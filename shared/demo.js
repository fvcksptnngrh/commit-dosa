import { buildStats } from './stats.js'

export function demoStats (year) {
  const weight = [2, 3, 3, 4, 5, 3, 2, 2, 3, 5, 4, 3]
  const days = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(year, 0, 1 + i)).toISOString().slice(0, 10)
    return { date, count: i % 9 < 4 ? weight[Number(date.slice(5, 7)) - 1] : 0 }
  })
  const commits = Array.from({ length: 40 }, (_, i) => ({
    message: i % 8 === 0 ? 'fix' : `feat: fitur nomor ${i}`,
    date: `${year}-03-01T${i % 5 < 2 ? '23' : '14'}:00:00+07:00`
  }))
  const repos = ['JavaScript', 'JavaScript', 'JavaScript', 'Vue', 'Vue', 'Python'].map(language => ({ language }))
  const total = days.reduce((sum, d) => sum + d.count, 0)
  return buildStats({ username: 'contoh', year, total, days, repos, commits, now: new Date(Date.UTC(year + 1, 0, 1)) })
}
