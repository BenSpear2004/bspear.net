import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import './central.css'

/* A short run in Central Command's own look: a request goes in, two agents work on it,
   the guard stops a bad push and the review decides when it's done. */

type Who = 'You' | 'Lead' | 'Builder' | 'Guard'
type Step = { who: Who; text: string; code?: string; mark?: 'no' | 'again' | 'yes' }

const run = (ask: string, plan: string, build: string, finding: string, fix: string, branch: string): Step[] => [
  { who: 'You', text: ask },
  { who: 'Lead', text: plan },
  { who: 'Builder', text: build },
  { who: 'Guard', text: 'Refused. Push a branch instead.', code: 'git push origin main', mark: 'no' },
  { who: 'Builder', text: 'Pushed to a branch.', code: `git push origin ${branch}` },
  { who: 'Lead', text: finding, mark: 'again' },
  { who: 'Builder', text: fix },
  { who: 'Lead', text: 'Checked the latest commit. Ready for you to merge.', mark: 'yes' },
]

const requests = [
  {
    name: 'Fix the save button',
    steps: run(
      'The save button does nothing on slow Wi-Fi.',
      'Plan: reproduce it, keep the form open until the save lands, add a test.',
      'Reproduced it. The form closed before the reply came back.',
      'A second tap still saves twice. Needs a fix.',
      'Turned the button off while saving and tested a double tap.',
      'fix/save-button',
    ),
  },
  {
    name: 'Add dark mode',
    steps: run(
      'Add a dark mode to the settings page.',
      'Plan: move the colors into tokens, add the switch, check contrast.',
      'Moved 14 colors into tokens and added the switch.',
      'Gray text on cards is too faint in dark. Needs a fix.',
      'Raised the contrast and added a check for it.',
      'feat/dark-mode',
    ),
  },
  {
    name: 'Speed up a page',
    steps: run(
      'The orders page takes four seconds to load.',
      'Plan: time it, find the slow query, fix it, time it again.',
      'One query ran once per order. Now it runs once.',
      'Faster, but nothing stops it from coming back. Needs a test.',
      'Added a test that fails if the page runs more than three queries.',
      'fix/orders-speed',
    ),
  },
]

const marks = { no: 'Refused', again: 'Rework', yes: 'Accept' }

export function CentralDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { amount: 0.35 })
  const [pick, setPick] = useState(0)
  const [at, setAt] = useState(1)
  const steps = requests[pick].steps
  const shown = still ? steps.length : at
  const done = shown >= steps.length
  const now = steps[Math.min(shown, steps.length - 1)].who

  useEffect(() => {
    if (!seen || still || done) return
    const id = setTimeout(() => setAt((n) => n + 1), 1500)
    return () => clearTimeout(id)
  }, [seen, still, done, at, pick])

  const start = (i: number) => {
    setPick(i)
    setAt(1)
  }
  const status = (who: Who) => (done ? 'Done' : now === who || (who === 'Builder' && now === 'Guard') ? 'Working' : 'Waiting')

  return (
    <div className="demo cc" ref={ref}>
      <div className="cc-top">
        <b>Command</b>
        <div className="cc-agents">
          {(['Lead', 'Builder'] as const).map((who) => (
            <span key={who} className={`cc-agent ${status(who).toLowerCase()}`}>
              <i /> {who} <em>{status(who)}</em>
            </span>
          ))}
        </div>
      </div>
      <div className="cc-picks" role="group" aria-label="Choose a request">
        {requests.map((r, i) => (
          <button key={r.name} aria-pressed={i === pick} onClick={() => start(i)}>
            {r.name}
          </button>
        ))}
      </div>
      <ol className="cc-feed">
        {steps.map((s, i) => (
          <motion.li
            key={`${pick}-${i}`}
            className={`cc-${s.who.toLowerCase()} ${s.mark ? `is-${s.mark}` : ''}`}
            initial={false}
            animate={i < shown ? { opacity: 1, y: 0, visibility: 'visible' } : { opacity: 0, y: 14, visibility: 'hidden' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="cc-who">{s.who}</span>
            <div>
              {s.code && <code>{s.code}</code>}
              <p>{s.text}</p>
            </div>
            {s.mark && <span className="cc-mark">{marks[s.mark]}</span>}
          </motion.li>
        ))}
      </ol>
      <div className="cc-foot">
        <div className="cc-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${shown / steps.length})` }} />
        </div>
        <button onClick={() => start(pick)} disabled={!done || still}>
          Run it again
        </button>
      </div>
    </div>
  )
}
