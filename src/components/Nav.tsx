import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { links } from '../data/site'
import { ThemeSwitch } from './ThemeSwitch'

const items = [
  { id: 'work', label: 'Work' },
  { id: 'ai', label: 'AI' },
  { id: 'data', label: 'Data' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

const MotionLink = motion.create(Link)

export function Nav() {
  const active = useLocation().pathname.split('/')[1]
  const [open, setOpen] = useState(false)
  const [over, setOver] = useState<string | null>(null)
  const knob = over ?? active // the raised knob visits whatever the mouse is on, then goes home
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="nav-wrap">
      <motion.div
        className="nav"
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.5 }}
      >
        <Link to="/" className="brand" aria-label="Ben Spear, home">
          {[...'Ben Spear'].map((c, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties} aria-hidden="true">
              {c}
            </span>
          ))}
        </Link>
        <nav aria-label="Main" className="nav-links" onPointerLeave={() => setOver(null)}>
          {items.map((i) => (
            <Link key={i.id} to={`/${i.id}`} aria-current={active === i.id ? 'page' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(i.id)}
            >
              {knob === i.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="nav-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span>{i.label}</span>
            </Link>
          ))}
        </nav>
        <div className="nav-end">
          <ThemeSwitch />
          <a className="nav-cta" href={`mailto:${links.email}`}>
            Email me
          </a>
          <button
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <span className={open ? 'burger x' : 'burger'} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
        <motion.div className="nav-progress" style={{ scaleX: progress }} aria-hidden="true" />
      </motion.div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="mobile-menu"
            initial={{ clipPath: 'inset(0px -40px 100% -40px round 20px)' }}
            animate={{ clipPath: 'inset(0px -40px -40px -40px round 20px)' }}
            exit={{ clipPath: 'inset(0px -40px 100% -40px round 20px)' }}
            transition={{ duration: 0.4, ease: [0.7, 0, 0.2, 1] }}
          >
            {items.map((i, k) => (
              <MotionLink
                key={i.id}
                to={`/${i.id}`}
                onClick={() => setOpen(false)}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.08 + k * 0.05 }}
              >
                {i.label}
              </MotionLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
