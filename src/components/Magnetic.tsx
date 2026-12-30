import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'

/* Pulls its child gently toward the pointer. */
export function Magnetic({ children }: { children: ReactNode }) {
  const still = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 })
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.25)
    y.set((e.clientY - r.top - r.height / 2) * 0.35)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.span className="magnetic" style={{ x, y }} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </motion.span>
  )
}
