import { useInView, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import '@fontsource-variable/manrope'
import './aqua.css'

/* AQUA's own workspace, rebuilt from its public front end with made-up data.
   It keeps AQUA's colors in every site theme. */

type Ask = { q: string; title: string; words: RegExp; answer: string; sql: string; cols: [string, string]; rows: [string, number][] }
const asks: Ask[] = [
  {
    q: 'Which branches opened the most accounts last month?',
    title: 'New accounts by branch',
    words: /branch|account/i,
    answer: 'Riverwalk opened the most accounts last month with 142, followed by Alamo Heights with 118 and Stone Oak with 97.',
    sql: "SELECT b.name, COUNT(*) AS opened\nFROM accounts a\nJOIN branches b ON b.id = a.branch_id\nWHERE a.opened_at >= '2026-11-01'\n  AND a.opened_at < '2026-12-01'\nGROUP BY b.name\nORDER BY opened DESC LIMIT 3;",
    cols: ['Branch', 'Opened'],
    rows: [
      ['Riverwalk', 142],
      ['Alamo Heights', 118],
      ['Stone Oak', 97],
    ],
  },
  {
    q: 'What days do we process the most deposits?',
    title: 'Deposits by weekday',
    words: /deposit|day/i,
    answer: 'Friday is the busiest day for deposits with 913, then Monday with 704 and Thursday with 566.',
    sql: "SELECT weekday, COUNT(*) AS deposits\nFROM transactions\nWHERE type = 'deposit'\nGROUP BY weekday\nORDER BY deposits DESC LIMIT 3;",
    cols: ['Weekday', 'Deposits'],
    rows: [
      ['Friday', 913],
      ['Monday', 704],
      ['Thursday', 566],
    ],
  },
  {
    q: 'Which loan types have the most open applications?',
    title: 'Open loan applications',
    words: /loan|application/i,
    answer: 'Auto loans have the most open applications with 64. Home loans have 41 and personal loans have 38.',
    sql: "SELECT loan_type, COUNT(*) AS open_apps\nFROM applications\nWHERE status = 'open'\nGROUP BY loan_type\nORDER BY open_apps DESC LIMIT 3;",
    cols: ['Loan type', 'Open'],
    rows: [
      ['Auto', 64],
      ['Home', 41],
      ['Personal', 38],
    ],
  },
]

// The same status lines the real app shows while it works.
const STAGES = [
  'Queued',
  'Checking the data structure',
  'Preparing a query',
  'Checking the query',
  'Running the approved query',
  'Preparing the answer',
]

type Turn = { id: number; q: string; ask?: Ask; done: boolean }
type Chat = { id: number; title: string; turns: Turn[] }
let nextId = 1
const newChat = (): Chat => ({ id: nextId++, title: 'New chat', turns: [] })

const Mark = () => (
  <svg className="aq-mark" viewBox="0 0 34 34" fill="none" strokeWidth="1.36" aria-hidden="true">
    <path d="M17 2.55C12.75 9.35 5.95 14.45 5.95 21.25a11.05 11.05 0 0 0 22.1 0C28.05 14.45 21.25 9.35 17 2.55Z" stroke="#cdc8ec" />
    <path d="M8.5 21.25c5.1-6.8 11.9 5.95 17.85-1.7M10.2 25.5c5.1-4.25 10.2 3.4 14.45-1.7" stroke="#f2f1ed" strokeLinecap="round" />
  </svg>
)
const Line = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

function Copy({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      className="aq-text"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => {
            setOk(true)
            setTimeout(() => setOk(false), 1800)
          },
          () => {},
        )
      }
    >
      {ok ? 'Copied' : label}
    </button>
  )
}

function ResultTable({ ask }: { ask: Ask }) {
  const [sort, setSort] = useState<{ col: 0 | 1; up: boolean } | null>(null)
  const rows = sort
    ? [...ask.rows].sort((a, b) => {
        const d = sort.col ? a[1] - b[1] : a[0].localeCompare(b[0])
        return sort.up ? d : -d
      })
    : ask.rows
  return (
    <div className="aq-table">
      <div className="aq-table-head">
        <h4>{ask.title}</h4>
        <Copy label="Copy table" text={[ask.cols, ...rows].map((r) => r.join('\t')).join('\n')} />
      </div>
      <table>
        <thead>
          <tr>
            {ask.cols.map((c, i) => (
              <th key={c} aria-sort={sort?.col === i ? (sort.up ? 'ascending' : 'descending') : undefined}>
                <button aria-label={`Sort by ${c}`} onClick={() => setSort((s) => ({ col: i as 0 | 1, up: s?.col === i ? !s.up : true }))}>
                  {c} <span aria-hidden="true">↕</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([n, v]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Chart({ ask }: { ask: Ask }) {
  const step = [10, 20, 25, 50, 100, 200, 250].find((s) => ask.rows[0][1] / s <= 5) ?? 500
  const top = Math.ceil(ask.rows[0][1] / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  return (
    <div className="aq-chart" role="img" aria-label={ask.rows.map(([n, v]) => `${n} ${v}`).join(', ')}>
      <div className="aq-plot">
        {ticks.map((t) => (
          <i key={t} style={{ bottom: `${(t / top) * 100}%` }}>
            <span>{t}</span>
          </i>
        ))}
        <div className="aq-bars">
          {ask.rows.map(([n, v], i) => (
            <div key={n} title={`${n}: ${v}`} style={{ height: `${(v / top) * 100}%`, animationDelay: `${i * 90}ms` }} />
          ))}
        </div>
      </div>
      <div className="aq-x">
        {ask.rows.map(([n]) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <p>{ask.cols[0]}</p>
    </div>
  )
}

export function AquaDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { once: true, amount: 0.5 })
  const touched = useRef(false)
  const [chats, setChats] = useState<Chat[]>(() => [newChat()])
  const [open, setOpen] = useState(chats[0].id)
  const [draft, setDraft] = useState('')
  const [stage, setStage] = useState<number | null>(null)
  const [visual, setVisual] = useState<{ ask: Ask; mode: 'chart' | 'table' } | null>(null)
  const [wide, setWide] = useState(false)
  const [side, setSide] = useState<boolean | null>(null) // null: let the width decide
  const [prompts, setPrompts] = useState(false)
  const chat = chats.find((c) => c.id === open)!
  const active = chat.turns.length > 0
  const pending = stage !== null

  const settle = useCallback(() => {
    setStage(null)
    setChats((all) => all.map((c) => ({ ...c, turns: c.turns.map((t) => ({ ...t, done: true })) })))
  }, [])

  const send = useCallback(
    (q: string) => {
      const text = q.trim()
      if (!text) return
      const ask = asks.find((a) => a.q === text) ?? asks.find((a) => a.words.test(text))
      setChats((all) =>
        all.map((c) =>
          c.id === open
            ? { ...c, title: c.turns.length ? c.title : (ask?.title ?? text), turns: [...c.turns, { id: nextId++, q: text, ask, done: false }] }
            : c,
        ),
      )
      setDraft('')
      setPrompts(false)
      setStage(0)
    },
    [open],
  )

  // Walk through AQUA's real stages, then show the answer.
  useEffect(() => {
    if (stage === null) return
    const last = stage >= STAGES.length - 1
    const id = setTimeout(() => (last ? settle() : setStage(stage + 1)), still ? 60 : 480)
    return () => clearTimeout(id)
  }, [stage, still, settle])

  // First time on screen, ask one question unless the visitor gets there first.
  useEffect(() => {
    if (!seen || still) return
    const q = asks[0].q
    let n = 0
    let id = setTimeout(function type() {
      if (touched.current) return
      if (n < q.length) {
        n += 2
        setDraft(q.slice(0, n))
        id = setTimeout(type, 34)
      } else {
        id = setTimeout(() => !touched.current && send(q), 450)
      }
    }, 1500)
    return () => clearTimeout(id)
    // Runs once per mount: `send` belongs to the first chat here.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [seen, still])

  useEffect(() => {
    const box = scroll.current
    const last = box?.lastElementChild as HTMLElement | null | undefined
    // Bring the newest question to the top so its answer reads from the start.
    if (box && last) box.scrollTo({ top: last.offsetTop - box.offsetTop, behavior: still ? 'instant' : 'smooth' })
  }, [chat.turns, still])

  const take = () => {
    if (!touched.current) {
      touched.current = true
      if (!active) setDraft('')
    }
  }
  const start = () => {
    const empty = chats.find((c) => !c.turns.length)
    const c = empty ?? newChat()
    if (!empty) setChats((all) => [...all, c])
    setOpen(c.id)
    setVisual(null)
    setSide(null)
  }

  const recents = chats.filter((c) => c.turns.length).reverse()
  const composer = (
    <div className="aq-composer-wrap">
      {active && (
        <p className="aq-status" role="status">
          {pending ? STAGES[stage] : 'Analysis complete'}
        </p>
      )}
      {prompts && (
        <div className="aq-prompts">
          <b>Saved prompts</b>
          {asks.map((a) => (
            <button
              key={a.q}
              onClick={() => {
                setDraft(a.q)
                setPrompts(false)
              }}
            >
              {a.q}
            </button>
          ))}
        </div>
      )}
      <form
        className="aq-composer"
        onSubmit={(e) => {
          e.preventDefault()
          if (!pending) send(draft)
        }}
      >
        <textarea
          rows={active ? 1 : 2}
          value={draft}
          maxLength={300}
          aria-label="Ask AQUA about your financial data"
          placeholder="Ask AQUA a question…"
          onChange={(e) => {
            touched.current = true
            setDraft(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
        />
        <div className="aq-tools">
          <span className="aq-model">
            <Line size={16} d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" /> qwen3:8b
          </span>
          <button type="button" className="aq-icon" aria-label="Saved prompts" aria-expanded={prompts} onClick={() => setPrompts(!prompts)}>
            <Line d="M7 4h10v16l-5-3-5 3Z" />
          </button>
          {pending ? (
            <button type="button" className="aq-send" aria-label="Stop response" onClick={settle}>
              <i className="aq-stop" />
            </button>
          ) : (
            <button className="aq-send" aria-label="Send message" disabled={!draft.trim()}>
              <Line size={20} d="M12 19V5M18 11l-6-6-6 6" />
            </button>
          )}
        </div>
      </form>
      <p className="aq-hint">Enter to {active ? 'send' : 'ask'} · Shift + Enter for a new line</p>
    </div>
  )

  return (
    <div className="demo aq" ref={ref} onPointerDown={take} onFocus={take}>
      <div className={`aq-shell${side === false ? ' no-side' : side ? ' show-side' : ''}`}>
        <aside className="aq-side" aria-label="Workspace navigation">
          <button className="aq-icon aq-collapse" aria-label="Close navigation" onClick={() => setSide(false)}>
            <Line d="M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM9 4v16M16 9l-3 3 3 3" />
          </button>
          {active && (
            <button className="aq-new" onClick={start}>
              <Line size={16} d="M12 5v14M5 12h14" /> New chat
            </button>
          )}
          <h4>Projects</h4>
          <p>No projects yet.</p>
          <h4>Recents</h4>
          {recents.length ? (
            recents.map((c) => (
              <button
                key={c.id}
                className="aq-chat-link"
                aria-current={c.id === open || undefined}
                onClick={() => {
                  setOpen(c.id)
                  setVisual(null)
                  setSide(null)
                }}
              >
                {c.title}
              </button>
            ))
          ) : (
            <p>No chats yet.</p>
          )}
          <div className="aq-account">
            <i aria-hidden="true">G</i> Guest
          </div>
        </aside>
        <div className="aq-main">
          <header className="aq-header">
            <button className="aq-icon aq-menu" aria-label="Open navigation" onClick={() => setSide(true)}>
              ☰
            </button>
            <strong>{chat.title}</strong>
            <span className="aq-badge">Demo data</span>
          </header>
          <div className={`aq-work${visual ? ' has-visual' : ''}${wide ? ' wide' : ''}`}>
            <div className={active ? 'aq-chat' : 'aq-chat aq-home'}>
              {active ? (
                <div className="aq-scroll" ref={scroll} tabIndex={0} role="region" aria-label="AQUA conversation">
                  {chat.turns.map((t) => (
                    <div key={t.id}>
                      <p className="aq-user">{t.q}</p>
                      <div className="aq-answer">
                        <b className="aq-who">AQUA</b>
                        {!t.done ? (
                          <p className="aq-thinking">AQUA is thinking…</p>
                        ) : t.ask ? (
                          <>
                            <p>{t.ask.answer}</p>
                            <details className="aq-sql">
                              <summary>SQL</summary>
                              <pre>{t.ask.sql}</pre>
                            </details>
                            <ResultTable ask={t.ask} />
                            <div className="aq-actions">
                              <button className="aq-text" onClick={() => setVisual({ ask: t.ask!, mode: 'chart' })}>
                                Show visuals
                              </button>
                              <Copy label="Copy response" text={t.ask.answer} />
                              <span>Answered by qwen3:8b</span>
                            </div>
                          </>
                        ) : (
                          <p>This demo only knows about branches, deposits and loans. Open the bookmark for questions it can answer.</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="aq-welcome">
                  <Mark />
                  <h3>Welcome to Aqua.</h3>
                  <p>Ask about your data. Bring a chart into view when you need one.</p>
                </div>
              )}
              {composer}
              <p className="aq-hint">Check important figures against your source.</p>
            </div>
            {visual && (
              <aside className="aq-visual" aria-label="Result visuals">
                <header>
                  <h4>Visuals</h4>
                  <button className="aq-expand" aria-pressed={wide} onClick={() => setWide(!wide)}>
                    {wide ? 'Restore split' : 'Expand visuals'}
                  </button>
                  <button
                    onClick={() => {
                      setVisual(null)
                      setWide(false)
                    }}
                  >
                    Close visuals
                  </button>
                </header>
                <div className="aq-tabs" role="group" aria-label="Result view">
                  {(['chart', 'table'] as const).map((m) => (
                    <button key={m} aria-pressed={visual.mode === m} onClick={() => setVisual({ ...visual, mode: m })}>
                      {m === 'chart' ? 'Chart' : 'Table'}
                    </button>
                  ))}
                </div>
                <p>{visual.ask.q}</p>
                {visual.mode === 'chart' ? <Chart key={visual.ask.title} ask={visual.ask} /> : <ResultTable ask={visual.ask} />}
              </aside>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
