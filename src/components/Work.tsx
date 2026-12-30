import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { featured, moreWork, type FeaturedProject } from '../data/projects'
import { ArrowIcon, GitHubIcon } from './Icons'
import { demos } from './demoMap'
import { Rise } from './Rise'


function Case({ p, flip }: { p: FeaturedProject; flip: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  // Phones skip the 3D tilt: the demo is as wide as the screen and has to be readable right away.
  const still = reduced || window.innerWidth < 900
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [38, 0])
  const rotateY = useTransform(scrollYProgress, [0, 1], [flip ? 16 : -16, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1])
  const Demo = demos[p.id]

  return (
    <article className={flip ? 'case flip' : 'case'} aria-labelledby={`${p.id}-t`}>
      <div className="case-copy">
        <Rise>
          <h3 id={`${p.id}-t`}>{p.name}</h3>
          <p className="case-meta">
            {p.kicker}, {p.period}
          </p>
          <p className="hook">{p.hook}</p>
          <p>{p.summary}</p>
          <p>{p.role}</p>
        </Rise>
        <Rise delay={0.08}>
          <details>
            <summary>How it works</summary>
            <div>
              <p>{p.challenge}</p>
              <p>{p.result}</p>
              <ul className="ticks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </details>
          <p className="stack">{p.stack.join(', ')}</p>
          <div className="case-links">
            <Link className="btn" to={`/work/${p.slug}`}>
              Read the full story
            </Link>
            {p.live && (
              <a className="link" href={p.live} target="_blank" rel="noopener noreferrer">
                Visit {p.name} <ArrowIcon size={15} />
              </a>
            )}
            {p.repo && (
              <a className="link" href={p.repo} target="_blank" rel="noopener noreferrer">
                <GitHubIcon /> See the code
              </a>
            )}
          </div>
        </Rise>
      </div>
      <div className="stage" ref={ref}>
        <motion.div className="tilt" style={still ? undefined : { rotateX, rotateY, scale }}>
          <Demo />
        </motion.div>
        <p className="demo-note">Interactive recreation with made-up data. Go ahead and click it.</p>
      </div>
    </article>
  )
}

export function Work() {
  return (
    <section className="work">
      <div className="wrap">
        <Rise>
          <h2 className="big">Three projects you can play with</h2>
        </Rise>
        {featured.map((p, i) => (
          <Case key={p.id} p={p} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  )
}

const FILTERS = ['All', ...Array.from(new Set(moreWork.flatMap((p) => p.tags)))]

export function MoreWork({ filters = false }: { filters?: boolean }) {
  const [open, setOpen] = useState<string | null>(moreWork[0].name)
  const [tag, setTag] = useState('All')
  const shown = tag === 'All' ? moreWork : moreWork.filter((p) => p.tags.includes(tag))
  return (
    <section className="more" aria-labelledby="more-t">
      <div className="wrap">
        <Rise>
          <h2 className="big" id="more-t">
            And plenty more
          </h2>
        </Rise>
        {filters && (
          <div className="chips" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f} aria-pressed={f === tag} onClick={() => setTag(f)}>
                {f}
              </button>
            ))}
          </div>
        )}
        <ul className="rows">
          {shown.map((p, i) => {
            const on = open === p.name
            return (
              <li key={p.name} className={on ? 'on' : ''}>
                <h3>
                  <button aria-expanded={on} aria-controls={`more-${i}`} onClick={() => setOpen(on ? null : p.name)}>
                    <span className="row-name">{p.name}</span>
                    <span className="row-tag">{p.tags.join(', ')}</span>
                    <span className="plus" aria-hidden="true" />
                  </button>
                </h3>
                <div className="fold" id={`more-${i}`} inert={!on}>
                  <div>
                    <div className="fold-in">
                      <p>{p.summary}</p>
                      <div>
                        <p>{p.note}</p>
                        <p className="stack">{p.stack.join(', ')}</p>
                        {p.page && (
                          <Link className="link" to={p.page}>
                            See how it works <ArrowIcon size={15} />
                          </Link>
                        )}
                        {p.repo && (
                          <a className="link" href={p.repo} target="_blank" rel="noopener noreferrer">
                            See the code <ArrowIcon size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
