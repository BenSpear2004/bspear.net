import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react'
import { useRef, useState } from 'react'
import { credentials, education, experience, links, profile, skillGroups } from '../data/site'
import { ArrowIcon, GitHubIcon, LinkedInIcon } from './Icons'
import { Magnetic } from './Magnetic'
import { Rise } from './Rise'

/* ---------- Marquee: drifts on its own, surges with scroll speed ---------- */
function Strip({ words, dir }: { words: string[]; dir: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const seen = useInView(ref)
  const pos = useMotionValue(dir === 1 ? -50 : 0)
  const { scrollY } = useScroll()
  const speed = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 50 })
  const skewX = useTransform(speed, [-2500, 2500], [10, -10], { clamp: true })
  const x = useTransform(pos, (v) => `${v}%`)
  useAnimationFrame((_, dt) => {
    if (still || !seen) return
    const step = (0.0016 + Math.min(Math.abs(speed.get()) / 250000, 0.02)) * Math.min(dt, 40)
    let next = pos.get() + step * dir
    if (next <= -50) next += 50
    if (next > 0) next -= 50
    pos.set(next)
  })
  return (
    <div className="strip" ref={ref}>
      <motion.div style={{ x, skewX: still ? 0 : skewX }}>
        {[...words, ...words].map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </motion.div>
    </div>
  )
}

export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <Strip dir={-1} words={['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Node.js', 'pgvector']} />
      <Strip dir={1} words={['AI agents', 'RAG', 'Raspberry Pi', 'Ubuntu', 'React Native', 'Whisper', 'Electron', 'SQLite']} />
    </div>
  )
}

/* ---------- Experience ---------- */
export function Experience() {
  const ref = useRef<HTMLOListElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  return (
    <section className="exp">
      <div className="wrap">
        <Rise>
          <h2 className="big">I’ve run the shift, fixed the laptops and shipped the code</h2>
        </Rise>
        <ol className="jobs" ref={ref}>
          <motion.span className="jobs-line" style={{ scaleY: still ? 1 : line }} aria-hidden="true" />
          {experience.map((j) => (
            <li key={j.org}>
              <Rise>
                <h3>{j.org}</h3>
                <p className="job-meta">
                  {j.role}, {j.place}
                  <br />
                  {j.dates}
                </p>
              </Rise>
              <Rise delay={0.08}>
                <ul>
                  {j.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </Rise>
            </li>
          ))}
        </ol>
        <div className="creds">
          <Rise>
            <h3>Education</h3>
            <p>
              <b>{education.program}</b>
              <br />
              {education.school}
            </p>
            <p>{education.note}</p>
            <ul className="cred-list">
              {credentials.map((c) => (
                <li key={c.name}>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.name} <ArrowIcon size={14} />
                    </a>
                  ) : (
                    <b>{c.name}</b>
                  )}
                  <span>
                    {c.issuer}
                    {c.date && `, ${c.date}`}
                  </span>
                </li>
              ))}
            </ul>
          </Rise>
          <Rise delay={0.08}>
            <h3>What I work with</h3>
            <dl className="skills">
              {skillGroups.map((g) => (
                <div key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>{g.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Rise>
        </div>
      </div>
    </section>
  )
}

/* ---------- About: words light up as you read down ---------- */
function Word({ text, p, at }: { text: string; p: MotionValue<number>; at: [number, number] }) {
  const opacity = useTransform(p, at, [0.2, 1])
  return <motion.span style={{ opacity }}>{text} </motion.span>
}

export function About() {
  const ref = useRef<HTMLParagraphElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 50%'] })
  const line =
    'I like both sides of a computer. I like picking the parts and putting a PC together, and I like writing the software that runs on it.'
  const words = line.split(' ')
  return (
    <section className="about">
      <div className="wrap">
        <h1 className="sr-only">About me</h1>
        <p className="about-line" ref={ref}>
          {still
            ? line
            : words.map((w, i) => (
                <Word key={i} text={w} p={scrollYProgress} at={[i / words.length, (i + 1) / words.length]} />
              ))}
        </p>
        <div className="about-photo">
          {/* The frame is what gets watched: a fully covered picture never counts as on screen. */}
          <motion.div initial={still ? false : 'covered'} whileInView="shown" viewport={{ once: true, amount: 0.15 }}>
          <motion.img
            src="/ben.jpg"
            alt="Ben Spear smiling, in a dark suit and a pink plaid tie"
            width={570}
            height={750}
            variants={{
              covered: { clipPath: 'inset(100% 0 0 0 round 20px)', scale: 1.15 },
              shown: { clipPath: 'inset(0% 0 0 0 round 20px)', scale: 1 },
            }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          </motion.div>
          <Rise>
            <ul className="facts">
              <li>
                <b>Junior Developer</b>
                <span>GH Logistics, since Nov 2026</span>
              </li>
              <li>
                <b>Computer Science</b>
                <span>UTSA, B.S. expected Dec 2026</span>
              </li>
              <li>
                <b>San Antonio, Texas</b>
                <span>Open to remote, Austin and Houston</span>
              </li>
              <li>
                <b>Eagle Scout</b>
                <span>and former college volleyball player</span>
              </li>
            </ul>
          </Rise>
        </div>
        <div className="about-cols">
          {profile.longBio.map((b, i) => (
            <Rise key={i} delay={i * 0.08}>
              <p>{b}</p>
            </Rise>
          ))}
          <Rise delay={0.16}>
            <p>{profile.outsideWork}</p>
          </Rise>
        </div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
export function Contact() {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const fontStretch = useTransform(scrollYProgress, [0.2, 1], ['62%', '125%'])
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      location.href = `mailto:${links.email}`
    }
  }
  return (
    <footer className="contact" ref={ref}>
      <div className="wrap">
        <motion.h2 style={{ fontStretch: still ? '110%' : fontStretch }}>Let’s talk.</motion.h2>
        <div className="contact-row">
          <p>{profile.availability}</p>
          <div className="actions">
            <Magnetic>
              <a className="btn solid" href={`mailto:${links.email}`}>
                {links.email}
              </a>
            </Magnetic>
            <button className="btn" onClick={copy} aria-live="polite">
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </div>
        <div className="foot">
          <span>© {YEAR} Benjamin Spear</span>
          <span className="foot-links">
            <a href={`${links.github}/bspear.net`} target="_blank" rel="noopener noreferrer">
              This site’s code
            </a>
            <a href={links.github} target="_blank" rel="noopener noreferrer">
              <GitHubIcon /> GitHub
            </a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedInIcon /> LinkedIn
            </a>
            {links.resume && (
              <a href={links.resume} download>
                Résumé
              </a>
            )}
          </span>
        </div>
      </div>
    </footer>
  )
}

const YEAR = new Date().getFullYear()
