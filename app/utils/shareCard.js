import { PERSONAS } from '../../shared/roasts.js'
import { gradeList, verdict, KKM } from '../../shared/grades.js'

const LEFT = 120
const RIGHT = 960

function wrapLines (ctx, text, maxWidth) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const line = lines[lines.length - 1]
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) lines.push(word)
    else lines[lines.length - 1] = next
  }
  return lines
}

// Gambar rapor 9:16 untuk diunggah. Warna diambil dari token CSS yang sama dengan halaman.
export async function drawShareCard (stats) {
  await Promise.all(['400 40px Tinos', '700 40px Tinos', '400 40px Kalam', '700 40px Kalam']
    .map(font => document.fonts.load(font).catch(() => {})))

  const css = getComputedStyle(document.documentElement)
  const token = name => css.getPropertyValue(name).trim()
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')

  const write = (text, x, y, { color = '--tinta', size = 40, bold = false, hand = false, align = 'left', fit } = {}) => {
    const font = () => `${bold ? 700 : 400} ${size}px ${hand ? 'Kalam' : 'Tinos'}`
    ctx.font = font()
    while (fit && size > 24 && ctx.measureText(text).width > fit) { size -= 2; ctx.font = font() }
    ctx.fillStyle = token(color)
    ctx.textAlign = align
    ctx.fillText(text, x, y)
    ctx.textAlign = 'left'
  }
  const rule = (y, color = '--garis', thickness = 2) => {
    ctx.fillStyle = token(color)
    ctx.fillRect(LEFT, y, RIGHT - LEFT, thickness)
  }

  ctx.fillStyle = token('--sampul')
  ctx.fillRect(0, 0, 1080, 1920)
  ctx.fillStyle = token('--kertas')
  ctx.fillRect(60, 60, 960, 1800)

  write('Commit Dosa', LEFT, 180, { size: 84, bold: true })
  write(`Laporan hasil belajar GitHub, tahun ${stats.year}`, LEFT, 240, { size: 38, color: '--pensil' })
  write('Nama', LEFT, 340, { size: 40 })
  write(`@${stats.username}`, LEFT + 130, 340, { size: 52, hand: true, color: '--pulpen', fit: 700 })
  rule(368, '--tinta', 3)
  rule(376, '--tinta', 3)

  write('Mata pelajaran', LEFT, 450, { size: 36, bold: true })
  write('Nilai', RIGHT, 450, { size: 36, bold: true, align: 'right' })
  rule(470, '--tinta')

  const grades = gradeList(stats)
  let y = 545
  for (const { name, score } of grades) {
    const red = score !== null && score < KKM
    write(name, LEFT, y, { size: 44 })
    write(String(score ?? '–'), RIGHT - 60, y + 4, { size: 66, hand: true, bold: true, align: 'center', color: red ? '--merah' : '--pulpen' })
    if (red) {
      ctx.strokeStyle = token('--merah')
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.ellipse(RIGHT - 60, y - 20, 72, 46, -0.08, 0.2, Math.PI * 2 + 0.5)
      ctx.stroke()
    }
    rule(y + 40)
    y += 104
  }
  write('Muatan lokal', LEFT, y, { size: 44 })
  write(stats.languages[0]?.name || '–', RIGHT, y, { size: 46, hand: true, color: '--pulpen', align: 'right', fit: 480 })
  rule(y + 40)

  const persona = PERSONAS[stats.persona]
  write('Predikat', LEFT, 1070, { size: 40 })
  write(persona.name, LEFT + 180, 1070, { size: 56, hand: true, bold: true, color: '--pulpen', fit: 660 })

  write('Grafik keaktifan', LEFT, 1150, { size: 36, bold: true })
  const base = 1340
  const max = Math.max(...stats.months, 1)
  const slot = (RIGHT - LEFT) / 12
  stats.months.forEach((count, i) => {
    const center = LEFT + i * slot + slot / 2
    const height = count ? Math.max(4, (count / max) * 130) : 0
    ctx.fillStyle = token('--pulpen')
    ctx.fillRect(center - 22, base - height, 44, height)
    if (count && i === stats.months.indexOf(max)) write(String(count), center, base - height - 12, { size: 34, hand: true, align: 'center' })
    write('JFMAMJJASOND'[i], center, base + 38, { size: 28, color: '--pensil', align: 'center' })
  })
  rule(base, '--tinta')

  const result = verdict(grades)
  write('Catatan wali kelas', LEFT, 1460, { size: 36, bold: true })
  // maksimal tiga baris, supaya catatan selalu berhenti di atas stempel
  let size = 42
  let lines
  do {
    ctx.font = `400 ${size}px Kalam`
    lines = wrapLines(ctx, `${persona.roast} ${result.note}`, RIGHT - LEFT)
    size -= 2
  } while (lines.length > 3 && size >= 30)
  lines.forEach((line, i) => {
    ctx.fillStyle = token('--merah')
    ctx.fillText(line, LEFT, 1520 + i * 56)
  })

  const stamp = result.stamp.toUpperCase()
  ctx.save()
  // cukup rendah untuk tidak menimpa catatan, cukup tinggi untuk tetap di atas kertas
  ctx.translate(RIGHT - 260, 1750)
  ctx.rotate(-0.14)
  ctx.font = '700 56px Tinos'
  const width = ctx.measureText(stamp).width + 60
  ctx.strokeStyle = token('--stempel')
  ctx.lineWidth = 7
  ctx.strokeRect(-width / 2, -48, width, 96)
  ctx.lineWidth = 2
  ctx.strokeRect(-width / 2 - 10, -58, width + 20, 116)
  write(stamp, 0, 19, { size: 56, bold: true, color: '--stempel', align: 'center' })
  ctx.restore()

  return canvas
}
