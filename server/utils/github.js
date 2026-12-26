const API = 'https://api.github.com'
const COMMIT_PAGES = 2

const PROFILE_QUERY = `
  query ($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      login
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false,
                   orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes { createdAt pushedAt primaryLanguage { name } }
      }
    }
  }
`

export class GitHubError extends Error {
  constructor (status, message) {
    super(message)
    this.status = status
  }
}

async function isRateLimit (response) {
  if (response.status === 429) return true
  if (response.headers?.get('retry-after') || response.headers?.get('x-ratelimit-remaining') === '0') return true
  const body = await response.text?.().catch(() => '')
  return /rate limit/i.test(body || '')
}

async function request (fetchImpl, token, path, options = {}) {
  const response = await fetchImpl(API + path, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'commit-dosa'
    }
  })
  if (response.status === 401) {
    throw new GitHubError(503, 'Token GitHub di server tidak valid atau sudah kedaluwarsa.')
  }
  if (response.status === 403 || response.status === 429) {
    if (await isRateLimit(response)) {
      throw new GitHubError(429, 'GitHub lagi membatasi permintaan. Coba lagi beberapa menit.')
    }
    console.error(`GitHub menolak token untuk ${path.split('?')[0]} (403)`)
    throw new GitHubError(503, 'GitHub menolak token server. Kabari pemilik situs.')
  }
  if (!response.ok) {
    const error = new GitHubError(502, 'GitHub sedang bermasalah. Coba lagi nanti.')
    error.githubStatus = response.status
    throw error
  }
  return response.json()
}

export async function fetchActivity (username, year, token, fetchImpl = fetch) {
  const from = `${year}-01-01T00:00:00Z`
  const to = `${year}-12-31T23:59:59Z`

  const profile = await request(fetchImpl, token, '/graphql', {
    method: 'POST',
    body: JSON.stringify({ query: PROFILE_QUERY, variables: { login: username, from, to } })
  })
  const user = profile.data?.user
  if (!user) {
    const types = (profile.errors || []).map(e => e.type)
    if (types.includes('RATE_LIMITED') || types.includes('RATE_LIMIT')) {
      throw new GitHubError(429, 'GitHub lagi membatasi permintaan. Coba lagi beberapa menit.')
    }
    if (types.some(type => type !== 'NOT_FOUND')) {
      throw new GitHubError(502, 'GitHub sedang bermasalah. Coba lagi nanti.')
    }
    throw new GitHubError(404, 'Username itu tidak ditemukan.')
  }

  const commits = []
  const query = encodeURIComponent(`author:${user.login} author-date:${year}-01-01..${year}-12-31 is:public`)
  for (let page = 1; page <= COMMIT_PAGES; page++) {
    let result
    try {
      result = await request(fetchImpl, token,
        `/search/commits?q=${query}&sort=author-date&order=desc&per_page=100&page=${page}`)
    } catch (error) {
      // 422: akun ini tidak bisa dicari. Halaman lanjutan yang gagal juga tidak fatal.
      if (error.githubStatus === 422 || page > 1) break
      throw error
    }
    for (const item of result.items) {
      // pengaman kedua: pesan commit dari repo privat tidak boleh keluar
      if (item.repository?.private !== false) continue
      commits.push({ message: item.commit.message, date: item.commit.author.date })
    }
    if (result.items.length < 100) break
  }

  const calendar = user.contributionsCollection.contributionCalendar
  return {
    username: user.login,
    year,
    total: calendar.totalContributions,
    days: calendar.weeks
      .flatMap(w => w.contributionDays)
      .filter(d => d.date.startsWith(`${year}-`))
      .map(d => ({ date: d.date, count: d.contributionCount })),
    repos: user.repositories.nodes
      .filter(r => r.pushedAt >= from && r.createdAt <= to)
      .map(r => ({ language: r.primaryLanguage?.name })),
    commits
  }
}
