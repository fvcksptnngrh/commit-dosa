import { PERSONAS } from '../../shared/roasts.js'

const MUTED = '#b9a8d6'
const CHART = '#78ad1f'
const font = (weight, size) => `${weight} ${size}px system-ui, sans-serif`

function wrapText (ctx, text, x, y, maxWidth, lineHeight) {
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, y)
      y += lineHeight
      line = word
    } else {
      line = next
    }
  }
  ctx.fillText(line, x, y)
  return y + lineHeight
}

function write (ctx, text, x, y, color, weight, size) {
  ctx.fillStyle = color
  ctx.font = font(weight, size)
  ctx.fillText(text, x, y)
}

function drawMonths (ctx, months) {
  const base = 1330
  const max = Math.max(...months, 1)
  const slot = 900 / 12
  write(ctx, 'Kontribusi per bulan', 90, 1040, MUTED, 500, 40)
  ctx.textAlign = 'center'
  months.forEach((count, i) => {
    const center = 90 + i * slot + slot / 2
    const height = count ? Math.max(6, (count / max) * 200) : 0
    if (height) {
      const radius = Math.min(12, height)
      ctx.fillStyle = CHART
      ctx.beginPath()
      // tanpa ctx.roundRect, yang belum ada di Safari lama
      const left = center - 24
      const top = base - height
      ctx.moveTo(left, base)
      ctx.arcTo(left, top, left + 48, top, radius)
      ctx.arcTo(left + 48, top, left + 48, base, radius)
      ctx.lineTo(left + 48, base)
      ctx.fill()
    }
    if (count && i === months.indexOf(max)) write(ctx, String(count), center, base - height - 16, '#ffffff', 700, 36)
    write(ctx, 'JFMAMJJASOND'[i], center, base + 46, MUTED, 500, 30)
  })
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff33'
  ctx.fillRect(90, base, 900, 2)
}

export function drawShareCard (stats) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  const persona = PERSONAS[stats.persona]

  ctx.fillStyle = '#12091f'
  ctx.fillRect(0, 0, 1080, 1920)
  write(ctx, `COMMIT DOSA ${stats.year}`, 90, 170, '#c6ff3d', 800, 56)
  write(ctx, `@${stats.username}`, 90, 240, MUTED, 500, 44)

  ctx.fillStyle = '#ffffff'
  ctx.font = font(900, 104)
  const y = wrapText(ctx, persona.name, 90, 460, 900, 116)
  ctx.font = font(500, 46)
  ctx.fillStyle = '#ff7ac6'
  wrapText(ctx, persona.roast, 90, y + 10, 900, 66)

  drawMonths(ctx, stats.months)

  const cells = [
    ['Kontribusi', String(stats.total)],
    ['Streak terpanjang', `${stats.streak} hari`],
    ['Bahasa andalan', stats.languages[0]?.name || '-'],
    ['Hari aktif', String(stats.activeDays)]
  ]
  cells.forEach(([label, value], i) => {
    const x = 90 + (i % 2) * 480
    const top = 1500 + Math.floor(i / 2) * 180
    write(ctx, label, x, top, MUTED, 500, 40)
    let size = 76
    ctx.font = font(800, size)
    while (size > 36 && ctx.measureText(value).width > 430) ctx.font = font(800, size -= 4)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(value, x, top + 84)
  })
  return canvas
}
