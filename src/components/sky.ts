/* The small sun and moon that live in the theme switch.
   `p` runs 0 (sun) -> 1 (total eclipse) -> 2 (moon). */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`

// Repeatable "random" so rays and stars stay put between frames.
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

const CRATERS = [
  [-0.34, -0.3, 0.25],
  [0.3, -0.46, 0.14],
  [0.4, 0.08, 0.21],
  [-0.14, 0.22, 0.15],
  [-0.56, 0.24, 0.12],
  [0.12, 0.58, 0.17],
] as const

export function drawStars(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, t: number) {
  if (alpha <= 0.01) return
  ctx.fillStyle = '#fff'
  for (let i = 0; i < 16; i++) {
    ctx.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i) * 1.6) + i)))
    const s = 0.7 + hash(i + 50) * 1.2
    ctx.fillRect(hash(i + 7) * w, hash(i + 31) * h, s, s)
  }
  ctx.globalAlpha = 1
}

export function drawSky(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, p: number, t: number, rim: string) {
  // The moon slides in from the upper right; once it has passed, the sun drops away to the lower left.
  const inn = 1 - clamp(p)
  const out = clamp(p - 1)
  const mx = x + inn * r * 3.1
  const my = y - inn * r * 1.25
  const sx = x - out * out * r * 4.2
  const sy = y + out * r * 2.1
  const gap = Math.hypot(mx - sx, my - sy) / r
  const total = 1 - smooth(0.02, 0.42, gap)
  const sun = 1 - smooth(0.45, 0.95, out)
  const moon = smooth(0.04, 0.3, p)

  if (sun > 0.01) {
    ctx.save()
    ctx.translate(sx, sy)
    ctx.globalAlpha = sun
    const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2)
    halo.addColorStop(0, `rgb(255 200 90 / ${0.7 * (1 - total * 0.7)})`)
    halo.addColorStop(1, 'rgb(255 160 40 / 0)')
    ctx.fillStyle = halo
    ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4)

    // turning, breathing rays
    ctx.fillStyle = '#ffb52e'
    ctx.globalAlpha = sun * (1 - total)
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + t * 0.24
      const len = r * (1.5 + 0.14 * Math.sin(t * 2.2 + i * 2.1))
      ctx.beginPath()
      ctx.moveTo(Math.cos(a - 0.14) * r * 1.02, Math.sin(a - 0.14) * r * 1.02)
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len)
      ctx.lineTo(Math.cos(a + 0.14) * r * 1.02, Math.sin(a + 0.14) * r * 1.02)
      ctx.fill()
    }

    // corona, only while the moon covers the sun
    if (total > 0.01) {
      ctx.lineCap = 'round'
      ctx.lineWidth = r * 0.06
      ctx.globalAlpha = sun * total * 0.8
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2
        const wing = 0.5 + 0.5 * Math.cos(a * 2 + 0.6) // longer along one axis, like a real corona
        const len = r * (1.2 + hash(i + 9) * 0.25 + wing * 0.42 + 0.06 * Math.sin(t * 1.7 + i))
        const g = ctx.createLinearGradient(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * len, Math.sin(a) * len)
        g.addColorStop(0, 'rgb(255 248 230 / 0.9)')
        g.addColorStop(1, 'rgb(205 209 215 / 0)')
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len)
        ctx.stroke()
      }
    }

    ctx.globalAlpha = sun
    const disc = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r)
    disc.addColorStop(0, '#fffbe6')
    disc.addColorStop(0.45, '#ffdf70')
    disc.addColorStop(0.85, '#ffae2b')
    disc.addColorStop(1, '#ff8a1a')
    ctx.fillStyle = disc
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, 7)
    ctx.fill()
    ctx.restore()
  }

  if (moon > 0.01) {
    const lit = smooth(0.25, 0.95, out)
    ctx.save()
    ctx.globalAlpha = moon
    if (lit > 0.01) {
      const glow = ctx.createRadialGradient(mx, my, r * 0.9, mx, my, r * 1.55)
      glow.addColorStop(0, `color-mix(in srgb, ${rim} ${Math.round(lit * 55)}%, transparent)`)
      glow.addColorStop(1, 'transparent')
      ctx.fillStyle = glow
      ctx.fillRect(mx - r * 1.6, my - r * 1.6, r * 3.2, r * 3.2)
    }
    ctx.translate(mx, my)
    const face = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05)
    face.addColorStop(0, mix([26, 24, 22], [250, 250, 246], lit))
    face.addColorStop(0.6, mix([16, 15, 14], [206, 209, 214], lit))
    face.addColorStop(1, mix([9, 8, 8], [118, 123, 133], lit))
    ctx.fillStyle = face
    ctx.beginPath()
    ctx.arc(0, 0, r * 1.012, 0, 7)
    ctx.fill()
    ctx.clip()
    for (const [cx, cy, cr] of CRATERS) {
      ctx.globalAlpha = moon * (0.12 + lit * 0.88) * 0.5
      ctx.fillStyle = mix([4, 4, 4], [128, 133, 144], lit)
      ctx.beginPath()
      ctx.arc(cx * r, cy * r, cr * r, 0, 7)
      ctx.fill()
      ctx.strokeStyle = mix([44, 41, 38], [255, 255, 252], lit)
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.arc(cx * r, cy * r, cr * r, 0.2, 2.5)
      ctx.stroke()
    }
    // the night side, creeping in as the sun leaves
    ctx.globalAlpha = moon * lit * 0.62
    const shade = ctx.createLinearGradient(-r * 0.1, -r * 0.1, r * 0.95, r * 0.75)
    shade.addColorStop(0, 'rgb(6 7 10 / 0)')
    shade.addColorStop(1, 'rgb(6 7 10 / 1)')
    ctx.fillStyle = shade
    ctx.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2)
    ctx.restore()
  }

  // ring of light at totality
  if (total > 0.3 && sun > 0.05) {
    ctx.save()
    ctx.globalAlpha = sun * smooth(0.3, 1, total)
    ctx.strokeStyle = '#fff6df'
    ctx.lineWidth = 1.1
    ctx.shadowColor = '#ffeec6'
    ctx.shadowBlur = r * 0.35
    ctx.beginPath()
    ctx.arc(x, y, r * 1.015, 0, 7)
    ctx.stroke()
    ctx.restore()
  }
  // diamond ring: the last bead of sunlight just before and just after
  const bead = smooth(0, 0.14, gap) * (1 - smooth(0.2, 0.5, gap)) * sun * moon
  if (bead > 0.02) {
    const a = Math.atan2(sy - my, sx - mx)
    const bx = sx + Math.cos(a) * r
    const by = sy + Math.sin(a) * r
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = bead
    const f = ctx.createRadialGradient(bx, by, 0, bx, by, r * 0.95)
    f.addColorStop(0, '#fff')
    f.addColorStop(0.14, 'rgb(255 244 214 / 0.95)')
    f.addColorStop(1, 'rgb(255 200 120 / 0)')
    ctx.fillStyle = f
    ctx.fillRect(bx - r, by - r, r * 2, r * 2)
    ctx.restore()
  }
}
