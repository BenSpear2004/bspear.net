import type { Shape } from './shapes'

/* Each shape is drawn once on a hidden canvas, then thousands of points are placed on it. */

const S = 840
// Sampling keys only; the drawn colors come from the theme.
const INK = '#ff0000'
const TONE = '#0000ff'
const ACCENT = '#00ff00'
const BALL = 0.41 // volleyball radius, as a share of the canvas

export type Points = { x: Float32Array; y: Float32Array; z: Float32Array; c: Uint8Array }

function drawShape(ctx: CanvasRenderingContext2D, shape: Shape) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, S, S)
  ctx.setTransform(S / 420, 0, 0, S / 420, 0, 0) // drawn on a 420 grid
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (shape === 'name') {
    ctx.fillStyle = INK
    ctx.font = `900 190px "Archivo Variable", Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('BEN', 210, 210, 410)
    ctx.fillStyle = ACCENT
    ctx.fillRect(12, 296, 396, 13)
  } else if (shape === 'agents') {
    // one hub, the chats around it, and the work passing between them
    const nodes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2
      return [210 + Math.cos(a) * 158, 210 + Math.sin(a) * 158] as const
    })
    ctx.strokeStyle = TONE
    ctx.lineWidth = 2.5
    nodes.forEach(([x, y], i) => {
      const [nx, ny] = nodes[(i + 1) % 7]
      ctx.beginPath()
      ctx.moveTo(210, 210)
      ctx.lineTo(x, y)
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(210 + (x + nx - 420) * 0.32, 210 + (y + ny - 420) * 0.32, nx, ny)
      ctx.stroke()
    })
    nodes.forEach(([x, y], i) => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(x, y, 33, 0, 7)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = i % 3 === 1 ? ACCENT : INK
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(x, y, 27, 0, 7)
      ctx.stroke()
      ctx.fillStyle = ctx.strokeStyle
      ctx.beginPath()
      ctx.arc(x, y, 10, 0, 7)
      ctx.fill()
    })
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(210, 210, 62, 0, 7)
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = INK
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(210, 210, 54, 0, 7)
    ctx.stroke()
    ctx.fillStyle = ACCENT
    ctx.beginPath()
    ctx.arc(210, 210, 32, 0, 7)
    ctx.fill()
  } else if (shape === 'calendar') {
    ctx.strokeStyle = INK
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.roundRect(20, 56, 380, 308, 24)
    ctx.stroke()
    ctx.fillStyle = TONE
    ctx.fillRect(44, 82, 130, 16)
    ctx.fillRect(316, 82, 60, 16)
    const busy = new Set([3, 8, 12, 13, 19, 22, 26, 30])
    for (let i = 0; i < 35; i++) {
      const x = 44 + (i % 7) * 48
      const y = 122 + Math.floor(i / 7) * 44
      if (i === 17) {
        ctx.fillStyle = ACCENT
        ctx.fillRect(x, y, 40, 35)
      } else {
        ctx.strokeStyle = INK
        ctx.lineWidth = 1.6
        ctx.strokeRect(x + 1, y + 1, 38, 33)
        if (busy.has(i)) {
          ctx.fillStyle = TONE
          ctx.fillRect(x + 6, y + 9, 28, 6)
          ctx.fillRect(x + 6, y + 20, 18, 6)
        }
      }
    }
  } else if (shape === 'server') {
    for (let i = 0; i < 4; i++) {
      const y = 52 + i * 82
      ctx.strokeStyle = INK
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.roundRect(40, y, 340, 66, 12)
      ctx.stroke()
      ctx.fillStyle = i === 2 ? ACCENT : TONE
      ctx.beginPath()
      ctx.arc(74, y + 33, 10, 0, 7)
      ctx.fill()
      ctx.fillStyle = TONE
      ctx.fillRect(100, y + 24, 44, 5)
      ctx.fillRect(100, y + 38, 28, 5)
      ctx.fillStyle = INK
      for (let k = 0; k < 10; k++) ctx.fillRect(172 + k * 19, y + 17, 6, 32)
    }
  } else {
    const r = 420 * BALL
    ctx.save()
    ctx.beginPath()
    ctx.arc(210, 210, r, 0, 7)
    ctx.clip()
    // three swirling panel groups, each with parallel seams
    for (let k = 0; k < 3; k++) {
      ctx.save()
      ctx.translate(210, 210)
      ctx.rotate((k * Math.PI * 2) / 3)
      ctx.strokeStyle = k === 0 ? ACCENT : k === 1 ? TONE : INK
      ctx.lineWidth = 9
      for (let j = 0; j < 3; j++) {
        ctx.beginPath()
        ctx.moveTo(j * 12, -j * 48)
        ctx.quadraticCurveTo(90 + j * 8, -70 - j * 52, 215, -10 - j * 66)
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.restore()
    ctx.strokeStyle = INK
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(210, 210, r - 3, 0, 7)
    ctx.stroke()
  }
}

export function samplePoints(shape: Shape, n: number): Points {
  const cv = document.createElement('canvas')
  cv.width = cv.height = S
  const ctx = cv.getContext('2d', { willReadFrequently: true })!
  drawShape(ctx, shape)
  const { data } = ctx.getImageData(0, 0, S, S)
  const on = (i: number) => data[i * 4 + 3] > 128
  const hits: number[] = []
  for (let i = 0; i < S * S; i++) {
    if (!on(i)) continue
    hits.push(i)
    // Edges get extra points, so letters and lines come out sharp instead of fuzzy.
    if (!on(i - 3) || !on(i + 3) || !on(i - 3 * S) || !on(i + 3 * S)) hits.push(i, i)
  }
  const p: Points = { x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), c: new Uint8Array(n) }
  for (let i = 0; i < n; i++) {
    // Even steps through the shape cover it without clumps or holes.
    const h = hits[Math.floor(((i + Math.random()) / n) * hits.length)]
    const x = ((h % S) + Math.random()) / S - 0.5
    const y = (Math.floor(h / S) + Math.random()) / S - 0.5
    p.x[i] = x
    p.y[i] = y
    // The ball is really round; the rest have a crisp face with some points trailing behind it.
    if (shape === 'volleyball') p.z[i] = Math.sqrt(Math.max(0, BALL * BALL - x * x - y * y)) * 0.9
    else p.z[i] = Math.random() < 0.78 ? (Math.random() - 0.5) * 0.012 : -Math.random() * 0.13
    p.c[i] = data[h * 4 + 2] > 128 ? 1 : data[h * 4 + 1] > 128 ? 2 : 0
  }
  return p
}
