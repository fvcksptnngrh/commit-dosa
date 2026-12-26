import { MIN_SAMPLE } from './stats.js'

export const KKM = 75

const clamp = n => Math.max(0, Math.min(100, Math.round(n)))

// Nilai 100 setahun penuh: 1000 kontribusi, 250 hari aktif, tanpa pesan asal dan tanpa commit malam.
export function gradeList (stats) {
  const sampled = stats.sampledCommits >= MIN_SAMPLE
  return [
    { key: 'kerajinan', name: 'Kerajinan', score: clamp(100 * Math.sqrt(stats.total / (1000 * stats.elapsed))) },
    { key: 'kedisiplinan', name: 'Kedisiplinan', score: clamp(100 * stats.activeDays / (250 * stats.elapsed)) },
    { key: 'kerapian', name: 'Kerapian', score: sampled ? clamp(100 - stats.lazyShare * 150) : null },
    { key: 'tidur', name: 'Jam tidur', score: sampled ? clamp(100 - stats.nightShare * 150) : null }
  ]
}

export function verdict (grades) {
  const graded = grades.filter(g => g.score !== null)
  const red = graded.filter(g => g.score < KKM).length
  if (red === 0) return { stamp: 'Naik kelas', note: 'Pertahankan. Orang tua tidak perlu dipanggil.' }
  if (red / graded.length > 0.5) return { stamp: 'Tinggal kelas', note: 'Mohon orang tua datang ke sekolah.' }
  return { stamp: 'Naik bersyarat', note: 'Naik, tapi jangan senang dulu.' }
}
