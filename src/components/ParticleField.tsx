import { useEffect, useRef } from 'react'
import { samplePoints, type Points } from './particleShapes'
import { SHAPES, type Shape } from './shapes'

/* Thousands of points that fly between shapes from Ben's life. The motion is worked out here
   and the graphics card draws the dots, so there can be many of them and they stay round. */

const VERT = `
attribute vec3 p; attribute vec2 k;
uniform vec2 res; uniform float dot; uniform mediump float grow;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
varying vec3 col; varying float a;
void main() {
  gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0);
  col = k.x < 0.5 ? c0 : k.x < 1.5 ? c1 : c2;
  a = mix(0.28, 1.0, p.z);
  gl_PointSize = dot * k.y * mix(0.7, 1.12, p.z) * grow;
  if (grow > 1.5 && k.x < 1.5) gl_PointSize = 0.0;
}`
const FRAG = `
precision mediump float;
varying vec3 col; varying float a; uniform mediump float grow;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float m = grow > 1.5 ? pow(max(0.0, 1.0 - d), 2.0) * 0.16 : 1.0 - smoothstep(0.62, 1.0, d);
  float o = m * a;
  gl_FragColor = vec4(col * o, grow > 1.5 ? 0.0 : o);
}`

const NAV = 76 // where the menu ends on a phone

type Painter = { colors: (c: number[][]) => void; draw: (w: number, h: number, dot: number, glow: boolean) => void }

function webgl(canvas: HTMLCanvasElement, n: number, pos: Float32Array, kind: Float32Array): Painter | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { res: at('res'), dot: at('dot'), grow: at('grow'), c: [at('c0'), at('c1'), at('c2')] }
  const kinds = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, kinds)
  gl.bufferData(gl.ARRAY_BUFFER, kind.byteLength, gl.DYNAMIC_DRAW)
  const k = gl.getAttribLocation(program, 'k')
  gl.enableVertexAttribArray(k)
  gl.vertexAttribPointer(k, 2, gl.FLOAT, false, 0, 0)
  const points = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, points)
  gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return {
    colors: (c) => c.forEach((v, i) => gl.uniform3f(u.c[i], v[0] / 255, v[1] / 255, v[2] / 255)),
    draw: (w, h, dot, glow) => {
      const dpr = canvas.width / w
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bindBuffer(gl.ARRAY_BUFFER, kinds)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, kind)
      gl.bindBuffer(gl.ARRAY_BUFFER, points)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos)
      gl.uniform2f(u.res, w, h)
      gl.uniform1f(u.dot, dot * dpr)
      if (glow) {
        gl.uniform1f(u.grow, 5)
        gl.drawArrays(gl.POINTS, 0, n)
      }
      gl.uniform1f(u.grow, 1)
      gl.drawArrays(gl.POINTS, 0, n)
    },
  }
}

/* For the rare browser without WebGL: the same points as plain squares. */
function plain(canvas: HTMLCanvasElement, n: number, pos: Float32Array, kind: Float32Array): Painter {
  const ctx = canvas.getContext('2d')
  let css: string[] = []
  if (!ctx) return { colors: () => {}, draw: () => {} }
  return {
    colors: (c) => (css = c.map((v) => `rgb(${v.join(' ')})`)),
    draw: (w, _h, dot) => {
      const dpr = canvas.width / w
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, _h)
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = css[c]
        for (let i = 0; i < n; i++) if (kind[i * 2] === c) ctx.fillRect(pos[i * 3], pos[i * 3 + 1], dot * 0.8, dot * 0.8)
      }
    },
  }
}

function toRgb(color: string): number[] {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
}

export function ParticleField({ shape, still }: { shape: Shape; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const shapeRef = useRef(shape)
  const wake = useRef(() => {})

  useEffect(() => {
    shapeRef.current = shape
    wake.current()
  }, [shape])

  useEffect(() => {
    const canvas = ref.current!
    const host = canvas.parentElement!
    const n = window.innerWidth < 760 ? 12000 : 30000
    const pos = new Float32Array(n * 3) // x, y, nearness
    const kind = new Float32Array(n * 2) // color, size
    const vx = new Float32Array(n)
    const vy = new Float32Array(n)
    const ease = new Float32Array(n).map(() => 0.014 + Math.random() * 0.03)
    const phase = new Float32Array(n).map(() => Math.random() * 6.28)
    for (let i = 0; i < n; i++) kind[i * 2 + 1] = 0.75 + Math.random() ** 3 * 0.9

    let w = 0
    let h = 0
    let narrow = false
    let room = 0 // on phones, the space between the menu and the headline
    let raf = 0
    let dead = false
    let visible = true
    let glow = false
    let painter: Painter | null = null
    let shapes: Record<Shape, Points> | null = null
    let tinted: Points | null = null
    const ptr = { x: -9999, y: -9999, nx: 0, ny: 0 }

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      glow = document.documentElement.dataset.theme === 'dark'
      painter?.colors(['--text', '--tone', '--accent-ink'].map((v) => toRgb(cs.getPropertyValue(v).trim())))
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = host.clientWidth
      h = host.clientHeight
      narrow = w < 900 && !window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches
      room = (host.querySelector<HTMLElement>('.hero-copy')?.offsetTop ?? h * 0.42) - NAV
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }

    const frame = (t: number) => {
      if (dead || !shapes || !painter) return
      const p = shapes[shapeRef.current]
      if (p !== tinted) {
        for (let i = 0; i < n; i++) kind[i * 2] = p.c[i]
        tinted = p
      }
      const size = !narrow
        ? Math.min(w * 0.42, h * 0.84)
        : Math.min(w * 0.86, room * (shapeRef.current === 'name' ? 2.1 : 1.08))
      const cx = narrow ? w / 2 : w * 0.77
      const cy = narrow ? NAV + room / 2 : h * 0.5
      const a = still ? 0 : Math.sin(t / 2600) * 0.3 + ptr.nx * 0.35
      const b = still ? 0 : Math.cos(t / 3400) * 0.1 + ptr.ny * 0.18
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const reach = narrow ? 4200 : 13000

      for (let i = 0; i < n; i++) {
        const j = i * 3
        const depth = p.z[i] * ca - p.x[i] * sa // how far toward the viewer
        const near = 1 + depth * 0.45
        const tx = cx + (p.x[i] * ca + p.z[i] * sa) * size * near
        const ty = cy + (p.y[i] - depth * b) * size * near
        if (still) {
          pos[j] = tx
          pos[j + 1] = ty
        } else {
          const drift = Math.sin(t / 900 + phase[i]) * 0.35
          vx[i] = (vx[i] + (tx + drift - pos[j]) * ease[i]) * 0.86
          vy[i] = (vy[i] + (ty + drift - pos[j + 1]) * ease[i]) * 0.86
          const dx = pos[j] - ptr.x
          const dy = pos[j + 1] - ptr.y
          const d2 = dx * dx + dy * dy
          if (d2 < reach) {
            const f = (1 - d2 / reach) * 2.6
            const d = Math.sqrt(d2) || 1
            vx[i] += (dx / d) * f
            vy[i] += (dy / d) * f
          }
          pos[j] += vx[i]
          pos[j + 1] += vy[i]
        }
        pos[j + 2] = Math.min(1, Math.max(0, 0.86 + depth * 2.6))
      }
      painter.draw(w, h, narrow ? 1.75 : 2.15, glow)
      if (!still && visible) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(frame)
    }
    wake.current = kick

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      ptr.x = e.clientX - r.left
      ptr.y = e.clientY - r.top
      ptr.nx = ptr.x / r.width - 0.5
      ptr.ny = ptr.y / r.height - 0.5
    }
    const onLeave = () => {
      ptr.x = ptr.y = -9999
    }
    const onLost = (e: Event) => {
      e.preventDefault()
      painter = null
    }
    const onBack = () => {
      painter = webgl(canvas, n, pos, kind)
      readColors()
      kick()
    }

    const ro = new ResizeObserver(() => {
      resize()
      kick()
    })
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) kick()
    })
    const mo = new MutationObserver(() => {
      readColors()
      kick()
    })

    const start = () => {
      if (dead) return
      shapes = Object.fromEntries(SHAPES.map((s) => [s, samplePoints(s, n)])) as Record<Shape, Points>
      resize()
      painter = webgl(canvas, n, pos, kind) ?? plain(canvas, n, pos, kind)
      readColors()
      for (let i = 0; i < n; i++) {
        pos[i * 3] = Math.random() * w
        pos[i * 3 + 1] = Math.random() * h
      }
      ro.observe(host)
      io.observe(host)
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
      host.addEventListener('pointercancel', onLeave)
      canvas.addEventListener('webglcontextlost', onLost)
      canvas.addEventListener('webglcontextrestored', onBack)
      kick()
    }
    // The name is drawn with the display font, so wait for it.
    document.fonts.load('900 190px "Archivo Variable"').then(start, start)

    return () => {
      dead = true
      wake.current = () => {}
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointercancel', onLeave)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onBack)
    }
  }, [still])

  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
