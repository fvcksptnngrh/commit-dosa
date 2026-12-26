import test from 'node:test'
import assert from 'node:assert/strict'
import { buildStats, longestStreak, pickPersona, wrappedYear } from '../shared/stats.js'
import { fetchActivity } from '../server/utils/github.js'
import { demoStats } from '../shared/demo.js'
import { gradeList, verdict } from '../shared/grades.js'

const commit = (message, hour = 14) => ({ message, date: `2026-05-01T${String(hour).padStart(2, '0')}:00:00+07:00` })

test('streak terpanjang', () => {
  assert.equal(longestStreak([1, 2, 0, 1, 1, 1, 0]), 3)
  assert.equal(longestStreak([]), 0)
})

test('persona', () => {
  assert.equal(pickPersona({ total: 10, streak: 1, commits: [] }), 'ghost')
  const ten = (message, hour) => Array.from({ length: 10 }, () => commit(message, hour))
  assert.equal(pickPersona({ total: 100, streak: 1, commits: ten('a', 23) }), 'owl')
  assert.equal(pickPersona({ total: 100, streak: 1, commits: ten('fix') }), 'minimalist')
  assert.equal(pickPersona({ total: 100, streak: 1, commits: [commit('fix', 23)] }), 'normal')
  assert.equal(pickPersona({ total: 100, streak: 31, commits: [] }), 'machine')
})

test('pesan favorit mengabaikan merge dan huruf besar', () => {
  const stats = buildStats({
    username: 'a', year: 2026, total: 5, days: [{ date: '2026-02-03', count: 5 }], repos: [],
    commits: [commit('Merge branch x'), commit('Merge branch x'), commit('Fix\n\ndetail'), commit('fix ')]
  })
  assert.deepEqual(stats.topMessage, { text: 'fix', count: 2 })
  assert.deepEqual(stats.languages, [])
  assert.deepEqual(stats.months, [0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  assert.equal(stats.activeDays, 1)
})

const reply = body => ({ ok: true, status: 200, json: async () => body })

test('fetchActivity membuang commit repo privat', async () => {
  const fakeFetch = async url => url.endsWith('/graphql')
    ? reply({ data: { user: {
      login: 'A',
      contributionsCollection: { contributionCalendar: { totalContributions: 3, weeks: [{ contributionDays: [{ date: '2025-12-31', contributionCount: 9 }, { date: '2026-01-01', contributionCount: 3 }] }] } },
      repositories: { nodes: [{ createdAt: '2025-01-01T00:00:00Z', pushedAt: '2026-02-01T00:00:00Z', primaryLanguage: { name: 'Vue' } }, { createdAt: '2019-01-01T00:00:00Z', pushedAt: '2020-01-01T00:00:00Z', primaryLanguage: null }, { createdAt: '2027-01-05T00:00:00Z', pushedAt: '2027-01-05T00:00:00Z', primaryLanguage: { name: 'Go' } }] }
    } } })
    : reply({ items: [false, true].map(isPrivate => ({ repository: { private: isPrivate }, commit: { message: String(isPrivate), author: { date: '2026-01-01T00:00:00Z' } } })) })

  const activity = await fetchActivity('a', 2026, 't', fakeFetch)
  assert.deepEqual(activity.commits.map(c => c.message), ['false'])
  assert.deepEqual(activity.repos, [{ language: 'Vue' }])
  assert.equal(activity.total, 3)
  assert.deepEqual(activity.days, [{ date: '2026-01-01', count: 3 }])
})

test('username tidak ada menjadi 404', async () => {
  const fakeFetch = async () => reply({ data: { user: null }, errors: [{ type: 'NOT_FOUND' }] })
  await assert.rejects(fetchActivity('x', 2026, 't', fakeFetch), { status: 404 })
})

test('token salah dan limit GraphQL dibedakan', async () => {
  await assert.rejects(fetchActivity('x', 2026, 't', async () => ({ ok: false, status: 401 })), { status: 503 })
  const limited = async () => reply({ errors: [{ type: 'RATE_LIMITED' }] })
  await assert.rejects(fetchActivity('x', 2026, 't', limited), { status: 429 })
})

const profile = reply({ data: { user: {
  login: 'a',
  contributionsCollection: { contributionCalendar: { totalContributions: 0, weeks: [] } },
  repositories: { nodes: [] }
} } })

test('pencarian commit 422 tidak menggagalkan rekap', async () => {
  const fakeFetch = async url => url.endsWith('/graphql') ? profile : { ok: false, status: 422 }
  assert.deepEqual((await fetchActivity('a', 2026, 't', fakeFetch)).commits, [])
})

test('403 karena limit dibedakan dari token ditolak', async () => {
  const forbidden = body => async () => ({ ok: false, status: 403, text: async () => body })
  await assert.rejects(fetchActivity('a', 2026, 't', forbidden('API rate limit exceeded')), { status: 429 })
  await assert.rejects(fetchActivity('a', 2026, 't', forbidden('Resource not accessible')), { status: 503 })
})

test('Januari merekap tahun sebelumnya', () => {
  assert.equal(wrappedYear(new Date('2027-01-03T00:00:00Z')), 2026)
  assert.equal(wrappedYear(new Date('2026-12-26T00:00:00Z')), 2026)
})

test('contoh rapor punya nilai merah dan hitam', () => {
  const grades = gradeList(demoStats(2026))
  assert.deepEqual(grades.map(g => g.score < 75), [true, true, false, true])
  assert.equal(verdict(grades).stamp, 'Tinggal kelas')
})

const base = { total: 0, activeDays: 0, elapsed: 1, sampledCommits: 0, lazyShare: 0, nightShare: 0 }

test('nilai diskalakan dengan bagian tahun yang sudah lewat', () => {
  const [full] = gradeList({ ...base, total: 500 })
  const [half] = gradeList({ ...base, total: 500, elapsed: 0.5 })
  assert.equal(full.score, 71)
  assert.equal(half.score, 100)
})

test('sampel terlalu sedikit tidak dinilai', () => {
  const grades = gradeList({ ...base, sampledCommits: 9, lazyShare: 1 })
  assert.deepEqual(grades.slice(2).map(g => g.score), [null, null])
  assert.equal(verdict(grades).stamp, 'Tinggal kelas')
})

test('stempel mengikuti jumlah nilai merah', () => {
  const stamp = scores => verdict(scores.map(score => ({ score }))).stamp
  assert.equal(stamp([80, 90, 75, null]), 'Naik kelas')
  assert.equal(stamp([40, 40, 80, 90]), 'Naik bersyarat')
  assert.equal(stamp([40, 40, 40, 90]), 'Tinggal kelas')
})
