export const MIN_SAMPLE = 10

const LAZY_WORDS = new Set([
  'fix', 'fixes', 'fixed', 'update', 'updates', 'updated', 'wip', 'test', 'testing',
  'edit', 'changes', 'change', 'commit', 'initial commit', 'first commit', 'bug', 'done', '.'
])

// Sepanjang Januari yang direkap masih tahun sebelumnya, karena tahun baru belum ada isinya.
export function wrappedYear (now = new Date()) {
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear()
}

// Bagian tahun yang sudah lewat, supaya nilai di tengah tahun tidak otomatis merah.
export function yearProgress (year, now = new Date()) {
  const start = Date.UTC(year, 0, 1)
  const end = Date.UTC(year + 1, 0, 1)
  return Math.min(1, Math.max(1 / 12, (now.getTime() - start) / (end - start)))
}

export function normalizeMessage (message) {
  return String(message).split('\n')[0].trim().toLowerCase().replace(/\s+/g, ' ')
}

// Jam diambil langsung dari string ISO supaya tetap memakai zona waktu si penulis commit.
function localHour (isoDate) {
  const match = /T(\d{2}):/.exec(isoDate || '')
  return match ? Number(match[1]) : null
}

export function habits (commits) {
  const hours = commits.map(c => localHour(c.date)).filter(h => h !== null)
  return {
    nightShare: hours.length ? hours.filter(h => h >= 22 || h < 5).length / hours.length : 0,
    lazyShare: commits.length
      ? commits.filter(c => LAZY_WORDS.has(normalizeMessage(c.message))).length / commits.length
      : 0
  }
}

function topMessage (commits) {
  const counts = new Map()
  for (const { message } of commits) {
    const text = normalizeMessage(message)
    if (!text || text.startsWith('merge ')) continue
    counts.set(text, (counts.get(text) || 0) + 1)
  }
  let best = null
  for (const [text, count] of counts) {
    if (!best || count > best.count) best = { text, count }
  }
  return best
}

function topLanguages (repos) {
  const counts = new Map()
  for (const { language } of repos) {
    if (language) counts.set(language, (counts.get(language) || 0) + 1)
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 100) }))
}

export function longestStreak (days) {
  let best = 0
  let current = 0
  for (const count of days) {
    current = count > 0 ? current + 1 : 0
    best = Math.max(best, current)
  }
  return best
}

export function pickPersona ({ total, streak, commits }) {
  const { nightShare, lazyShare } = habits(commits)
  const enough = commits.length >= MIN_SAMPLE

  if (total < 50) return 'ghost'
  if (enough && nightShare >= 0.35) return 'owl'
  if (enough && lazyShare >= 0.25) return 'minimalist'
  if (streak >= 30) return 'machine'
  if (total >= 1000) return 'factory'
  return 'normal'
}

export function buildStats ({ username, year, total, days, repos, commits, now = new Date() }) {
  const counts = days.map(d => d.count)
  const months = Array(12).fill(0)
  for (const { date, count } of days) months[Number(date.slice(5, 7)) - 1] += count
  const streak = longestStreak(counts)
  return {
    username,
    year,
    total,
    streak,
    activeDays: counts.filter(n => n > 0).length,
    months,
    elapsed: yearProgress(year, now),
    languages: topLanguages(repos),
    topMessage: topMessage(commits),
    sampledCommits: commits.length,
    ...habits(commits),
    persona: pickPersona({ total, streak, commits })
  }
}
