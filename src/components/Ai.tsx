import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { judge } from '../lib/guard'
import { bridges, fuse, keywordRank, type Schema } from '../lib/retrieval'

const ease = [0.16, 1, 0.3, 1] as const

/* ---------- Table search: a made-up pizza shop database ---------- */
const shop: Schema = {
  customer: ['id', 'name', 'phone', 'city'],
  order: ['id', 'customer_id', 'store_id', 'coupon_id', 'placed_at', 'total'],
  order_item: ['id', 'order_id', 'menu_item_id', 'quantity'],
  menu_item: ['id', 'title', 'size', 'price'],
  driver: ['id', 'name', 'hired_on'],
  delivery: ['id', 'order_id', 'driver_id', 'left_at', 'arrived_at', 'miles'],
  store: ['id', 'city', 'opened_on'],
  employee: ['id', 'store_id', 'name', 'role'],
  shift: ['id', 'employee_id', 'starts_at', 'ends_at'],
  coupon: ['id', 'code', 'discount'],
  ingredient: ['id', 'title', 'unit'],
  recipe: ['id', 'menu_item_id', 'ingredient_id', 'amount'],
  supplier: ['id', 'name', 'phone'],
  stock: ['id', 'store_id', 'ingredient_id', 'supplier_id', 'on_hand'],
  review: ['id', 'order_id', 'stars', 'comment'],
  payment: ['id', 'order_id', 'method', 'amount'],
}

// The meaning ranking is written by hand here. In AQUA it comes from an embedding model.
const asks = [
  {
    text: 'Which suppliers are behind our most popular pizza?',
    meaning: ['menu_item', 'order_item', 'supplier', 'recipe'],
    why: 'Only one word matches a table name, so keywords alone would miss the pizza. Meaning finds it, and the joins fill the gap in between.',
  },
  {
    text: 'How happy are customers in each city?',
    meaning: ['review', 'customer', 'order', 'store'],
    why: 'No table is called “happy”. Meaning finds the reviews, and keywords pin down the city.',
  },
  {
    text: 'Which drivers have the slowest deliveries?',
    meaning: ['delivery', 'driver', 'shift', 'order'],
    why: 'Both lists put the same two tables on top. When they agree, those tables win.',
  },
]

function Ranks({ title, names, best }: { title: string; names: string[]; best?: boolean }) {
  const still = useReducedMotion()
  return (
    <div className={best ? 'rank best' : 'rank'}>
      <h3>{title}</h3>
      <ol>
        {names.map((name, i) => (
          <motion.li
            key={name}
            layout={!still}
            initial={still ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: (best ? 0.35 : 0) + i * 0.06, ease }}
          >
            <i>{i + 1}</i>
            <code>{name}</code>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export function RetrievalDemo() {
  const [pick, setPick] = useState(0)
  const ask = asks[pick]
  const keyword = keywordRank(shop, ask.text)
  const picked = fuse(ask.meaning, keyword)
  const joins = bridges(shop, picked)
  const used = new Set([...picked, ...joins])
  return (
    <div className="qb rag">
      <div className="chips" role="group" aria-label="Choose a question">
        {asks.map((a, i) => (
          <button key={a.text} aria-pressed={i === pick} onClick={() => setPick(i)}>
            {a.text}
          </button>
        ))}
      </div>
      <div className="rag-ranks" key={pick}>
        <Ranks title="By keyword" names={keyword} />
        <Ranks title="By meaning" names={ask.meaning} />
        <Ranks title="Combined" names={picked} best />
      </div>
      <h3 className="rag-title">
        The model sees {used.size} of {Object.keys(shop).length} tables
      </h3>
      <ul className="rag-tables">
        {Object.keys(shop).map((name) => (
          <li key={name} className={picked.includes(name) ? 'in' : joins.includes(name) ? 'join' : ''}>
            {name}
            {joins.includes(name) && <span>to join</span>}
          </li>
        ))}
      </ul>
      <p className="qb-find">{ask.why}</p>
      <p className="demo-note">
        The keyword ranking, the combining and the joins run live in your browser. The meaning ranking is written by hand
        here; in AQUA it comes from an embedding model.
      </p>
    </div>
  )
}

/* ---------- Guard: type a command and see the verdict ---------- */
const tries = [
  'git push origin main',
  'git commit -m "never push to main"',
  'npm test && bash -c "git push -f origin fix"',
  'cat .env',
  'git push origin fix/save-button',
]

export function GuardDemo() {
  const [line, setLine] = useState(tries[0])
  const { ok, reason } = judge(line)
  const blank = line.trim() === ''
  return (
    <div className="qb guard">
      <label htmlFor="guard-in">Type a command, or pick one</label>
      <div className="guard-in">
        <span aria-hidden="true">$</span>
        <input
          id="guard-in"
          value={line}
          onChange={(e) => setLine(e.target.value)}
          maxLength={200}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </div>
      <div className={blank ? 'verdict' : ok ? 'verdict yes' : 'verdict no'} role="status">
        <b>{blank ? 'Waiting' : ok ? 'Allowed' : 'Refused'}</b>
        <p>{blank ? 'Nothing to check yet.' : reason}</p>
      </div>
      <ul className="guard-tries">
        {tries.map((t) => (
          <li key={t}>
            <button aria-pressed={t === line} onClick={() => setLine(t)}>
              {t}
            </button>
          </li>
        ))}
      </ul>
      <p className="demo-note">A smaller version of the real guard. Nothing you type runs or leaves this page.</p>
    </div>
  )
}

/* ---------- Jarvis: what happens after you talk ---------- */
// Jarvis, plus the ways speech-to-text commonly mishears it.
const NAME = /\b(j|ch|sh|g)[aeou]+r?\s?v[aiu]+s+e?\b|\bjarv|\bdarv|\bjavi'?s\b/i
const heard = [
  { say: 'Hey Jarvis, put on ESPN', does: 'Opens ESPN on the TV' },
  { say: 'Hey Jervis, what games are on?', does: 'Opens the live guide' },
  { say: 'Hey, Travis just called', does: '' },
]

export function JarvisDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { amount: 0.4 })
  const [pick, setPick] = useState(0)
  const [at, setAt] = useState(0)
  const { say, does } = heard[pick]
  const isHim = NAME.test(say)
  const steps = [
    { name: 'Wake word', text: 'A small model thinks it heard “Hey Jarvis”.' },
    { name: 'Second check', text: isHim ? 'A speech model listens again and agrees.' : 'A speech model listens again. That wasn’t his name.' },
    { name: 'Listen', text: 'The TV goes quiet and Whisper turns the rest into text.' },
    { name: 'Understand', text: 'Home Assistant matches the words to something it can do.' },
    { name: 'Act', text: does },
  ]
  const last = isHim ? steps.length : 2
  const shown = still ? last : at

  useEffect(() => {
    if (!seen || still || at >= last) return
    const id = setTimeout(() => setAt((n) => n + 1), at === 0 ? 300 : 800)
    return () => clearTimeout(id)
  }, [seen, still, at, last])

  return (
    <div className="qb jar" ref={ref}>
      <div className="chips" role="group" aria-label="Choose what the microphone hears">
        {heard.map((h, i) => (
          <button
            key={h.say}
            aria-pressed={i === pick}
            onClick={() => {
              setPick(i)
              setAt(0)
            }}
          >
            “{h.say}”
          </button>
        ))}
      </div>
      <ol className="jar-steps">
        {steps.map((s, i) => {
          const on = i < shown
          const stop = on && i === 1 && !isHim
          return (
            <li key={s.name} className={stop ? 'stop' : on ? 'on' : ''}>
              <b>{s.name}</b>
              <p>{i < last ? s.text : 'Never starts.'}</p>
            </li>
          )
        })}
      </ol>
      <p className="demo-note">An animated walk-through. The name check is the same pattern Jarvis uses.</p>
    </div>
  )
}
