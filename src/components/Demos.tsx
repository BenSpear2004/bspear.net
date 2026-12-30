import { motion, useInView } from 'motion/react'
import { useRef, useState } from 'react'

/* Small interactive recreations of each project, using made-up sample data. */

const spring = { type: 'spring', stiffness: 420, damping: 24 } as const

/* ---------- Wall calendar ---------- */
type Ev = { d: number; t: string; c: 'main' | 'alt' | 'quiet' }
const seed: Ev[] = [
  { d: 3, t: 'Practice', c: 'main' },
  { d: 6, t: 'Tacos', c: 'alt' },
  { d: 9, t: 'Dentist', c: 'quiet' },
  { d: 12, t: 'Games', c: 'main' },
  { d: 12, t: 'Groceries', c: 'quiet' },
  { d: 17, t: 'Movie', c: 'alt' },
  { d: 20, t: 'Pizza', c: 'alt' },
  { d: 24, t: 'Trip', c: 'main' },
  { d: 25, t: 'Trip', c: 'main' },
  { d: 29, t: 'Haircut', c: 'quiet' },
]
const extras = ['Pickup', 'Laundry', 'Game', 'Dinner', 'Library']
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const tones = ['main', 'alt', 'quiet'] as const

export function CalendarDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const [added, setAdded] = useState<Ev[]>([])
  const [day, setDay] = useState(12) // the day spelled out under the grid on phones
  const add = (d: number) => {
    setDay(d)
    setAdded((a) => [...a, { d, t: extras[a.length % extras.length], c: tones[a.length % 3] }])
  }
  const all = [...seed, ...added]

  return (
    <div className="demo cal" ref={ref}>
      <div className="cal-head">
        <b>December</b>
        <span>Tap a day to add something</span>
      </div>
      <div className="cal-dow" aria-hidden="true">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <span key={d}>
            {d[0]}
            <i>{d.slice(1)}</i>
          </span>
        ))}
      </div>
      <div className="cal-grid">
        <span className="pad" />
        <span className="pad" />
        {Array.from({ length: 31 }, (_, k) => k + 1).map((d) => {
          const evs = all.filter((e) => e.d === d).slice(-2)
          return (
            <button
              key={d}
              className={d === day ? 'day is-picked' : 'day'}
              onClick={() => add(d)}
              aria-label={`December ${d}${evs.length ? `: ${evs.map((e) => e.t).join(', ')}` : ''}. Add a sample event`}
            >
              <span className="n">{d}</span>
              {seen &&
                evs.map((e) => (
                  <motion.span
                    key={e.t + all.indexOf(e)}
                    className={`ev ${e.c}`}
                    initial={{ y: -46, opacity: 0, rotate: -8 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    transition={{ ...spring, delay: all.indexOf(e) < seed.length ? 0.2 + all.indexOf(e) * 0.09 : 0 }}
                  >
                    {e.t}
                  </motion.span>
                ))}
            </button>
          )
        })}
      </div>
      <div className="cal-day" aria-hidden="true">
        <b>
          {weekdays[(day + 1) % 7]}, December {day}
        </b>
        <ul>
          {all
            .filter((e) => e.d === day)
            .slice(-3)
            .map((e) => (
              <li key={all.indexOf(e)}>
                <i className={`ev ${e.c}`} /> {e.t}
              </li>
            ))}
        </ul>
      </div>
    </div>
  )
}
