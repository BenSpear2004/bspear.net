import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { featured } from '../data/projects'
import { Rise } from './Rise'

const spring = { type: 'spring', stiffness: 140, damping: 18 } as const

/* ---------- Query builder: made-up pizza shop orders ---------- */
type Order = { day: string; item: string; channel: string; total: number }
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ITEMS = ['Pepperoni', 'Cheese', 'Veggie', 'Wings', 'Pasta']
const CHANNELS = ['App', 'Phone', 'Walk-in']

const orders: Order[] = (() => {
  let seed = 2901
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
  const pick = <T,>(list: T[], weights: number[]) => {
    let r = rnd() * weights.reduce((a, b) => a + b, 0)
    for (let i = 0; i < list.length; i++) if ((r -= weights[i]) <= 0) return list[i]
    return list[list.length - 1]
  }
  const price: Record<string, number> = { Pepperoni: 16, Cheese: 13, Veggie: 15, Wings: 11, Pasta: 9 }
  return Array.from({ length: 600 }, () => {
    const item = pick(ITEMS, [34, 22, 12, 20, 12])
    return {
      day: pick(DAYS, [9, 9, 10, 12, 24, 22, 14]),
      item,
      channel: pick(CHANNELS, [52, 28, 20]),
      total: Math.round((price[item] * (1 + Math.floor(rnd() * 3)) + rnd() * 6) * 100) / 100,
    }
  })
})()

const MEASURES = {
  orders: { label: 'Number of orders', sql: 'COUNT(*)', as: 'orders' },
  revenue: { label: 'Revenue', sql: 'SUM(total)', as: 'revenue' },
  average: { label: 'Average order', sql: 'ROUND(AVG(total), 2)', as: 'avg_order' },
} as const
const GROUPS = { day: 'Day of week', item: 'Menu item', channel: 'How they ordered' } as const
type Measure = keyof typeof MEASURES
type Group = keyof typeof GROUPS

const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 100 ? 2 : 0 })
const KEYWORDS = /\b(SELECT|COUNT|SUM|ROUND|AVG|AS|FROM|WHERE|GROUP BY|ORDER BY|DESC)\b/g

export function QueryBuilder() {
  const [measure, setMeasure] = useState<Measure>('revenue')
  const [group, setGroup] = useState<Group>('day')
  const [channel, setChannel] = useState('All')
  const m = MEASURES[measure]

  const rows = useMemo(() => {
    const kept = orders.filter((o) => channel === 'All' || o.channel === channel)
    const groups = new Map<string, number[]>()
    kept.forEach((o) => groups.set(o[group], [...(groups.get(o[group]) ?? []), o.total]))
    return [...groups]
      .map(([name, t]) => {
        const sum = t.reduce((a, b) => a + b, 0)
        return { name, value: measure === 'orders' ? t.length : measure === 'revenue' ? sum : sum / t.length }
      })
      .sort((a, b) => b.value - a.value)
  }, [measure, group, channel])

  const show = (v: number) => (measure === 'orders' ? v.toLocaleString() : money(v))
  const sql = `SELECT ${group}, ${m.sql} AS ${m.as}\nFROM orders${channel === 'All' ? '' : `\nWHERE channel = '${channel}'`}\nGROUP BY ${group}\nORDER BY ${m.as} DESC;`
  const max = rows[0]?.value ?? 1
  const top = rows[0]
  const last = rows[rows.length - 1]

  return (
    <div className="qb">
      <div className="qb-controls">
        <Picker label="Show me" value={measure} set={(v) => setMeasure(v as Measure)} options={Object.entries(MEASURES).map(([k, v]) => [k, v.label])} />
        <Picker label="By" value={group} set={(v) => setGroup(v as Group)} options={Object.entries(GROUPS)} />
        <Picker label="Ordered through" value={channel} set={setChannel} options={['All', ...CHANNELS].map((c) => [c, c])} />
      </div>
      <div className="qb-out">
        <pre className="sql" aria-label="The SQL this builds">
          <code>{sql.split(KEYWORDS).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</code>
        </pre>
        <div className="qb-chart" aria-live="polite">
          {rows.map((r) => (
            <motion.div layout className="qb-row" key={r.name} transition={spring}>
              <span>{r.name}</span>
              <div className="qb-track">
                <motion.div initial={false} animate={{ scaleX: r.value / max }} transition={spring} />
              </div>
              <b>{show(r.value)}</b>
            </motion.div>
          ))}
        </div>
      </div>
      {top && last && (
        <p className="qb-find">
          <b>{top.name}</b> leads at {show(top.value)}. <b>{last.name}</b> is lowest at {show(last.value)}.
        </p>
      )}
      <p className="demo-note">600 orders from a made-up pizza shop. The SQL updates as you change the question.</p>
    </div>
  )
}

function Picker({ label, value, set, options }: { label: string; value: string; set: (v: string) => void; options: string[][] }) {
  return (
    <div className="picker" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="chips">
        {options.map(([k, text]) => (
          <button key={k} aria-pressed={k === value} onClick={() => set(k)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Clean-up: a messy table sorts itself out ---------- */
type Row = { id: number; name: string; date: string; amount: string; bad?: string }
const STEPS: { title: string; rows: Row[] }[] = [
  {
    title: 'The raw export',
    rows: [
      { id: 1, name: '  maria LOPEZ', date: '12/03/26', amount: '$42.10' },
      { id: 2, name: 'James Carter', date: '2026-12-04', amount: '18.5' },
      { id: 3, name: 'james carter ', date: 'Dec 4 2026', amount: '18.50' },
      { id: 4, name: 'PRIYA shah', date: '12-5-2026', amount: '' },
      { id: 5, name: 'Tom  Nguyen', date: '2026/12/06', amount: '$ 77' },
    ],
  },
  {
    title: 'Tidy the names',
    rows: [
      { id: 1, name: 'Maria Lopez', date: '12/03/26', amount: '$42.10' },
      { id: 2, name: 'James Carter', date: '2026-12-04', amount: '18.5' },
      { id: 3, name: 'James Carter', date: 'Dec 4 2026', amount: '18.50' },
      { id: 4, name: 'Priya Shah', date: '12-5-2026', amount: '' },
      { id: 5, name: 'Tom Nguyen', date: '2026/12/06', amount: '$ 77' },
    ],
  },
  {
    title: 'Use one date and money format',
    rows: [
      { id: 1, name: 'Maria Lopez', date: '2026-12-03', amount: '42.10' },
      { id: 2, name: 'James Carter', date: '2026-12-04', amount: '18.50' },
      { id: 3, name: 'James Carter', date: '2026-12-04', amount: '18.50' },
      { id: 4, name: 'Priya Shah', date: '2026-12-05', amount: '' },
      { id: 5, name: 'Tom Nguyen', date: '2026-12-06', amount: '77.00' },
    ],
  },
  {
    title: 'Remove the duplicate, flag what’s missing',
    rows: [
      { id: 1, name: 'Maria Lopez', date: '2026-12-03', amount: '42.10' },
      { id: 2, name: 'James Carter', date: '2026-12-04', amount: '18.50' },
      { id: 4, name: 'Priya Shah', date: '2026-12-05', amount: 'Missing', bad: 'amount' },
      { id: 5, name: 'Tom Nguyen', date: '2026-12-06', amount: '77.00' },
    ],
  },
]

export function CleanUp() {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { once: true, amount: 0.5 })
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!seen || !auto || still || step >= STEPS.length - 1) return
    const id = setTimeout(() => setStep((s) => s + 1), 1700)
    return () => clearTimeout(id)
  }, [seen, auto, still, step])

  const go = (n: number) => {
    setAuto(false)
    setStep(n)
  }
  const cur = STEPS[still && auto ? STEPS.length - 1 : step]
  const at = STEPS.indexOf(cur)

  return (
    <div className="clean" ref={ref}>
      <div className="clean-steps" role="group" aria-label="Clean-up steps">
        {STEPS.map((s, i) => (
          <button key={s.title} aria-pressed={i === at} className={i <= at ? 'done' : ''} onClick={() => go(i)}>
            <i>{i + 1}</i>
            {s.title}
          </button>
        ))}
      </div>
      <div className="clean-table" role="table" aria-label={cur.title}>
        <div className="clean-row head" role="row">
          <span role="columnheader">Customer</span>
          <span role="columnheader">Date</span>
          <span role="columnheader">Amount</span>
        </div>
        <AnimatePresence initial={false}>
          {cur.rows.map((r) => (
            <motion.div
              layout={!still}
              className="clean-row"
              role="row"
              key={r.id}
              exit={{ opacity: 0, x: 60, height: 0, paddingBlock: 0 }}
              transition={{ duration: 0.45 }}
            >
              {(['name', 'date', 'amount'] as const).map((k) => (
                <span role="cell" key={k} className={r.bad === k ? 'bad' : ''}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={r[k]}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      {r[k] || '\u00a0'}
                    </motion.span>
                  </AnimatePresence>
                </span>
              ))}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <p className="demo-note">Made-up records. Click a step to jump to it.</p>
    </div>
  )
}

/* ---------- Coin flips: simulation settling onto theory ---------- */
const FLIPS = 16
const TOTAL = 100_000
const THEORY = Array.from({ length: FLIPS + 1 }, (_, k) => {
  let c = 1
  for (let i = 0; i < k; i++) c = (c * (FLIPS - i)) / (i + 1)
  return c / 2 ** FLIPS
})
const PEAK = THEORY[FLIPS / 2] * 1.25

function flipBatch(counts: number[], n: number) {
  const next = counts.slice()
  for (let i = 0; i < n; i++) {
    let bits = Math.floor(Math.random() * 65536)
    let heads = 0
    while (bits) {
      heads += bits & 1
      bits >>= 1
    }
    next[heads]++
  }
  return next
}

export function CoinFlips() {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const [counts, setCounts] = useState<number[]>(() => Array(FLIPS + 1).fill(0))
  const [run, setRun] = useState(0)
  const done = counts.reduce((a, b) => a + b, 0)

  useEffect(() => {
    if (!seen) return
    let total = 0
    let raf = 0
    let counts0 = Array(FLIPS + 1).fill(0)
    const tick = () => {
      // start slow so you can watch it wobble, then speed up
      const n = still ? TOTAL : Math.min(Math.max(2, Math.ceil(total * 0.06)), TOTAL - total)
      counts0 = flipBatch(counts0, n)
      total += n
      setCounts(counts0)
      if (total < TOTAL) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, still, run])

  const off = done ? Math.max(...counts.map((c, k) => Math.abs(c / done - THEORY[k]))) * 100 : 0

  return (
    <div className="coins" ref={ref}>
      <div className="coins-top">
        <p>
          <b>{done.toLocaleString()}</b>
          <span>of 100,000 runs</span>
        </p>
        <p>
          <b>{off.toFixed(2)}%</b>
          <span>biggest gap from theory</span>
        </p>
        <button className="btn" onClick={() => setRun((r) => r + 1)}>
          Run it again
        </button>
      </div>
      <div className="coins-chart" role="img" aria-label="Bar chart of heads per 16 coin flips, matching the expected bell shape">
        {counts.map((c, k) => (
          <div className="coin-col" key={k}>
            <div className="coin-bar" style={{ transform: `scaleY(${done ? Math.min(c / done / PEAK, 1) : 0})` }} />
            <i style={{ bottom: `calc(28px + (100% - 28px) * ${THEORY[k] / PEAK})` }} />
            <span>{k}</span>
          </div>
        ))}
      </div>
      <p className="coins-key">
        <span className="key-bar" /> Simulated <span className="key-dot" /> What the math predicts
        <em>Heads out of 16 flips</em>
      </p>
    </div>
  )
}

/* ---------- Benchmarks ---------- */
export function Benchmarks() {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { once: true, amount: 0.4 }) || still
  const metrics = featured[0].metrics ?? []
  return (
    <div className="bench" ref={ref}>
      {metrics.map((m, i) => (
        <div className="bench-card" key={m.label}>
          <p className="bench-x">
            <b>{Math.round(m.before / m.after)}×</b> faster
          </p>
          <h3>{m.label}</h3>
          {[
            ['Before', m.before, 1, 'slow'],
            ['After', m.after, m.after / m.before, 'fast'],
          ].map(([name, v, frac, cls]) => (
            <div className="bench-row" key={name}>
              <span>{name}</span>
              <div className="bench-track">
                <motion.div
                  className={cls as string}
                  initial={false}
                  animate={{ scaleX: seen ? Math.max(frac as number, 0.012) : 0 }}
                  transition={{ duration: 1.2 * Math.max(frac as number, 0.25), delay: 0.2 + i * 0.3, ease: 'easeOut' }}
                />
              </div>
              <b>
                {(v as number).toLocaleString()} {m.unit}
              </b>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ---------- A line that draws itself, for headers ---------- */
export function Sparkline() {
  const still = useReducedMotion()
  return (
    <svg className="spark" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
      <motion.path
        d="M0 230 C90 225 120 190 200 196 S330 150 400 160 S520 90 610 118 S760 70 830 84 S980 20 1060 40 S1160 18 1200 10"
        fill="none"
        stroke="var(--accent-ink)"
        strokeWidth="5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={still ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.2, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
      />
    </svg>
  )
}

export function DataSection({ title, children, text }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="dsec">
      <div className="wrap">
        <Rise>
          <h2>{title}</h2>
          <p className="dsec-text">{text}</p>
        </Rise>
        <Rise delay={0.08}>{children}</Rise>
      </div>
    </section>
  )
}
