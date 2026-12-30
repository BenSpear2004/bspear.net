import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { links } from '../data/site'
import { GitHubIcon, LinkedInIcon } from './Icons'
import { Magnetic } from './Magnetic'
import { ParticleField } from './ParticleField'
import { SHAPES, type Shape } from './shapes'

const captions: Record<Shape, string> = {
  name: 'Ben Spear, San Antonio',
  agents: 'My coding agents',
  calendar: 'My family’s wall calendar',
  server: 'My home server',
  volleyball: 'My college sport',
}

const lines = ['I build', 'software', 'people', 'actually use.']

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const still = !!useReducedMotion()
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 160])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  // Each shape stays for a few seconds; picking one restarts the clock.
  useEffect(() => {
    if (still) return
    const id = setTimeout(() => setI((v) => (v + 1) % SHAPES.length), 8500)
    return () => clearTimeout(id)
  }, [i, still])

  return (
    <section className="hero" id="top" ref={ref}>
      <ParticleField shape={SHAPES[i]} still={still} />
      <motion.div className="wrap hero-copy" style={still ? undefined : { y, opacity: fade }}>
        <h1 aria-label="I build software people actually use.">
          {lines.map((l, k) => (
            <span className="mask" key={l} aria-hidden="true">
              <motion.span
                className={k === 3 ? 'line hot' : 'line'}
                initial={still ? false : { y: '165%', fontStretch: '62%' }}
                animate={{ y: '0%', fontStretch: '112%' }}
                transition={{ duration: 1.1, delay: 0.15 + k * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div
          initial={still ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
        >
          <p className="hero-sub">
            I’m Ben, a junior developer in San Antonio who works with AI and data. I build tools for logistics teams by day,
            and agents, a voice assistant and a family wall calendar at home.
          </p>
          <div className="actions">
            <Magnetic>
              <Link className="btn solid" to="/work">
                View my work
              </Link>
            </Magnetic>
            {links.resume && (
              <Magnetic>
                <a className="btn" href={links.resume} download>
                  Download résumé
                </a>
              </Magnetic>
            )}
            <a className="icon-btn" href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <GitHubIcon />
            </a>
            <a
              className="icon-btn"
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <LinkedInIcon />
            </a>
          </div>
        </motion.div>
      </motion.div>
      <div className="wrap shape-bar">
        <div className="shape-caption">
          <AnimatePresence mode="wait">
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {captions[SHAPES[i]]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="shape-dots" role="group" aria-label="Choose the particle shape">
          {SHAPES.map((s, k) => (
            <button key={s} aria-label={`Show ${s}`} aria-pressed={k === i} onClick={() => setI(k)}>
              <span>
                {k === i && <i key={`${i}-fill`} className={still ? 'full' : ''} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
