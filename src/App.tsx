import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Contact } from './components/Story'
import { AboutPage, AiPage, ContactPage, DataPage, ExperiencePage, Home, NotFound, ProjectPage, WorkPage } from './pages'

const ease = [0.76, 0, 0.24, 1] as const
let first = true

/* Runs when a new page mounts, while the curtain still covers the screen. */
function Arrive() {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (first) {
      first = false
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    ref.current?.focus({ preventScroll: true })
  }, [])
  return <span ref={ref} tabIndex={-1} className="sr-only" />
}

export default function App() {
  const location = useLocation()
  const still = useReducedMotion()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} initial="in" animate="show" exit="out">
          <Arrive />
          {!still && (
            <motion.div
              className="curtain"
              aria-hidden="true"
              variants={{
                in: { y: '0%', visibility: 'visible' },
                // Hidden while parked, so theme fades and phone toolbars never catch its color.
                show: { y: '-100%', visibility: 'hidden', transition: { duration: 0.65, ease, visibility: { delay: 0.65, duration: 0 } } },
                out: { y: ['100%', '0%'], visibility: 'visible', transition: { duration: 0.45, ease, visibility: { duration: 0 } } },
              }}
            />
          )}
          <motion.div
            variants={{
              in: { opacity: 0 },
              show: { opacity: 1, transition: { duration: still ? 0.2 : 0.4, delay: still ? 0 : 0.2 } },
              out: { opacity: still ? 0 : 1, transition: { duration: 0.15 } },
            }}
          >
            <main id="main">
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<ProjectPage />} />
                <Route path="/ai" element={<AiPage />} />
                <Route path="/data" element={<DataPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/experience" element={<ExperiencePage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Contact />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  )
}
