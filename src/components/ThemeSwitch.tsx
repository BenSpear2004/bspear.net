import { useEffect, useRef, useState } from 'react'
import { EclipseIcon, MoonIcon, SunIcon } from './Icons'
import { drawSky, smooth } from './sky'

const themes = [
  { id: 'light', label: 'Light', Icon: SunIcon },
  { id: 'eclipse', label: 'Eclipse', Icon: EclipseIcon },
  { id: 'dark', label: 'Dark', Icon: MoonIcon },
] as const

const current = () =>
  Math.max(
    0,
    themes.findIndex((t) => t.id === document.documentElement.dataset.theme),
  )
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

type Move = { from: number; to: number; start: number; length: number; applied: boolean }

/** Picking a theme slides the knob along its groove while the sun and moon on it meet in an eclipse on the way. */
export function ThemeSwitch() {
  const [at, setAt] = useState(current)
  const [moving, setMoving] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const knob = useRef<HTMLSpanElement>(null)
  const p = useRef(at) // where the sky is now: 0 sun, 1 eclipse, 2 moon
  const move = useRef<Move | null>(null)
  const wake = useRef(() => {})

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let last = 0
    let rim = token('--rim')

    const apply = (to: number) => {
      const paint = () => {
        document.documentElement.dataset.theme = themes[to].id
        rim = token('--rim')
        // Match the phone browser's own toolbar to the canvas.
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', token('--bg'))
      }
      if (calm.matches || !document.startViewTransition) paint()
      else {
        // The new theme opens out of the knob as a growing circle.
        const box = knob.current!.getBoundingClientRect()
        const x = box.left + box.width / 2
        const y = box.top + box.height / 2
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 160
        document.startViewTransition(paint).ready.then(
          () =>
            document.documentElement.animate(
              { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
              { duration: 950, easing: 'cubic-bezier(0.6, 0, 0.25, 1)', fill: 'both', pseudoElement: '::view-transition-new(root)' },
            ),
          () => {},
        )
      }
    }

    const draw = (now: number, swell: number) => {
      const cv = canvas.current
      if (!cv) return
      const w = cv.clientWidth
      const h = cv.clientHeight
      const dpr = Math.min(devicePixelRatio || 1, 3)
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
      }
      const ctx = cv.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const seg = (w - 8) / 3
      const t = calm.matches ? 1 : now / 1000
      if (knob.current) knob.current.style.transform = `translateX(${seg * p.current}px)`
      drawSky(ctx, 4 + seg * (p.current + 0.5), h / 2, Math.min(h * 0.24, seg * 0.28) * (1 + swell * 0.22), p.current, t, rim)
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const m = move.current
      // full speed while moving, a gentle 30 frames a second while idle
      if (!m && now - last < 32) return
      last = now
      let swell = 0
      if (m) {
        const k = Math.min(Math.max(now - m.start, 0) / m.length, 1)
        // Going all the way across, pause at totality before the two part.
        const through = Math.min(m.from, m.to) < 0.7 && Math.max(m.from, m.to) > 1.3
        p.current = through
          ? k < 0.55
            ? m.from + (1 - m.from) * smooth(0, 0.42, k)
            : 1 + (m.to - 1) * smooth(0.55, 1, k)
          : m.from + (m.to - m.from) * smooth(0, 1, k)
        swell = Math.sin(k * Math.PI)
        if (!m.applied && k > 0.42) {
          m.applied = true
          apply(m.to)
        }
        if (k >= 1) {
          move.current = null
          setMoving(false)
        }
      }
      draw(now, swell)
    }

    wake.current = () => {
      cancelAnimationFrame(raf)
      if (!calm.matches) {
        raf = requestAnimationFrame(frame)
        return
      }
      const m = move.current
      if (m) {
        p.current = m.to
        if (!m.applied) apply(m.to)
        move.current = null
        setMoving(false)
      }
      draw(0, 0)
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', token('--bg'))
    const onSize = () => calm.matches && draw(0, 0)
    const onCalm = () => wake.current()
    window.addEventListener('resize', onSize)
    calm.addEventListener('change', onCalm)
    wake.current()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onSize)
      calm.removeEventListener('change', onCalm)
    }
  }, [])

  const pick = (next: number) => {
    if (next === at) return
    setAt(next)
    setMoving(true)
    try {
      localStorage.setItem('theme', themes[next].id)
    } catch {
      /* storage unavailable */
    }
    move.current = {
      from: p.current,
      to: next,
      start: performance.now(),
      length: 700 + Math.abs(next - p.current) * 650,
      applied: false,
    }
    wake.current()
  }

  return (
    <div className="theme" role="group" aria-label="Color theme" data-moving={moving || undefined}>
      <span className="theme-live" aria-hidden="true">
        <span className="theme-knob" ref={knob} />
        <canvas ref={canvas} />
      </span>
      {themes.map(({ id, label, Icon }, i) => (
        <button key={id} aria-label={label} title={label} aria-pressed={i === at} onClick={() => pick(i)}>
          <Icon size={16} />
        </button>
      ))}
    </div>
  )
}
