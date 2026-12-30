import { useInView, useReducedMotion } from 'motion/react'
import { Armchair, ArrowUp, Brain, Check, CircleHelp, GitPullRequest, ShieldCheck, ShieldX, Square, Terminal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Figure } from './central/Figure'
import { LiveMap } from './central/LiveMap'
import { poseWords, stepsFor, taskFor, tasks, type Line, type Task } from './central/run'
import './central/central.css'

/* A small working copy of Central Command: hand it a request, watch the map, answer the question,
   merge the pull request. The run is made up; the guard's verdicts come from the real check in lib/guard. */

type Tab = 'command' | 'questions' | 'office' | 'pulls'
const tabs = [
  { id: 'command', label: 'Command', Icon: Terminal },
  { id: 'questions', label: 'Questions', Icon: CircleHelp },
  { id: 'office', label: 'Office', Icon: Armchair },
  { id: 'pulls', label: 'PRs', Icon: GitPullRequest },
] as const

export function CentralDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const seen = useInView(ref, { amount: 0.3 })
  const [tab, setTab] = useState<Tab>('command')
  const [task, setTask] = useState<Task | null>(tasks[0])
  const [at, setAt] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [stopped, setStopped] = useState(false)
  const [merged, setMerged] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [draft, setDraft] = useState('')

  const steps = useMemo(() => (task ? stepsFor(task) : []), [task])
  const last = steps.length - 1
  const step = task ? steps[at] : null
  const done = !!task && at === last
  const busy = !!task && !done && !stopped
  const asking = busy && !!step?.asks

  const reply = (text: string) => {
    setAnswer(text)
    setAt((n) => n + 1)
    setTab('command')
  }

  useEffect(() => {
    if (!busy || !step || !task || !seen) return
    const id = setTimeout(
      () => {
        if (step.asks) setAnswer(task.options[0])
        setAt((n) => n + 1)
      },
      // With less motion asked for, everything but the question is already there.
      still && !step.asks ? 0 : step.ms,
    )
    return () => clearTimeout(id)
  }, [busy, step, task, seen, still])

  useEffect(() => {
    if (!busy || !seen) return
    const id = setInterval(() => setSeconds((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [busy, seen])

  // Follow the newest line inside the conversation only, never the page.
  useEffect(() => {
    const el = log.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: still ? 'auto' : 'smooth' })
  }, [at, task, tab, still, stopped, merged])

  const start = (next: Task | null) => {
    setTask(next)
    setAt(0)
    setAnswer(null)
    setStopped(false)
    setMerged(false)
    setSeconds(0)
    setTab('command')
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setDraft('')
    ;(document.activeElement as HTMLElement | null)?.blur()
    start(taskFor(text))
  }

  const lines = steps.slice(0, at + 1).flatMap((s) => (s.line ? [s.line] : []))
  const badge = { questions: asking ? 1 : 0, pulls: done && !merged ? 1 : 0, command: 0, office: 0 }
  const lead = step && !(stopped && step.lead.pose !== 'done') ? step.lead : { pose: 'idle' as const, doing: stopped ? 'Stopped' : 'Nothing to do' }
  const builder = step && !(stopped && step.builder.pose !== 'done') ? step.builder : { pose: 'idle' as const, doing: stopped ? 'Stopped' : 'Nothing to do' }
  const pair = [
    { who: 'lead' as const, name: 'Lead', job: 'Plans and reviews', chat: lead },
    { who: 'builder' as const, name: 'Builder', job: 'Writes the code', chat: builder },
  ]
  const live = pair.filter((p) => !['idle', 'done'].includes(p.chat.pose))

  const row = (line: Line, i: number) => {
    if (line.kind === 'you') return <p key={i} className="cc-you">{line.text}</p>
    if (line.kind === 'command') return <p key={i} className="cc-says">{line.text}</p>
    if (line.kind === 'guard')
      return (
        <div key={i} className={line.ok ? 'cc-guard is-ok' : 'cc-guard'}>
          {line.ok ? <ShieldCheck size={16} aria-hidden="true" /> : <ShieldX size={16} aria-hidden="true" />}
          <div>
            <code>{line.code}</code>
            {!line.ok && <p>{line.reason}</p>}
          </div>
          <b>{line.ok ? 'Allowed' : 'Refused'}</b>
        </div>
      )
    if (line.kind === 'question')
      return (
        <div key={i} className="cc-note">
          <i className="hue-builder" />
          <p>
            <b>Builder</b> {answer ? <>asked you something. You said: {answer}.</> : 'has a question for you.'}
          </p>
          {asking && (
            <button className="cc-primary" onClick={() => setTab('questions')}>
              Answer
            </button>
          )}
        </div>
      )
    if (line.kind === 'pull')
      return (
        <div key={i} className="cc-says">
          <p>{merged ? 'You merged it. That part is always yours.' : 'It’s ready. I can’t merge it, so that part is yours.'}</p>
          <button className="cc-primary" onClick={() => setTab('pulls')}>
            <GitPullRequest size={15} aria-hidden="true" /> Open the pull request
          </button>
        </div>
      )
    return (
      <div key={i} className="cc-note">
        <i className={line.who === 'Lead' ? 'hue-lead' : 'hue-builder'} />
        <p>
          <b>{line.who}</b> {line.text}
        </p>
        {line.verdict && <b className={line.verdict === 'Accept' ? 'tone-ok' : 'tone-warn'}>{line.verdict}</b>}
      </div>
    )
  }

  return (
    <div className="demo cc" ref={ref}>
      <div className="cc-app">
      <aside className="cc-side">
        <p className="cc-brand">
          <span>
            <Brain size={18} aria-hidden="true" />
          </span>
          Central Command
        </p>
        <div className="cc-nav" role="group" aria-label="Views">
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
              <Icon size={17} aria-hidden="true" />
              {label}
              {badge[id] > 0 && <em>{badge[id]}</em>}
            </button>
          ))}
        </div>
        <div className="cc-chats">
          <h4>Run from here</h4>
          <p className="cc-chat is-root">
            <i className={busy ? 'is-live' : ''} /> Command
          </p>
          <h4>
            Working now <span>{live.length}</span>
          </h4>
          {live.length === 0 && <p className="cc-muted">No chats working right now</p>}
          {live.map((p) => (
            <p key={p.who} className={`cc-chat hue-${p.who} ${p.who === 'builder' ? 'is-nested' : ''}`}>
              <i className="is-live" /> {p.name} <span>{p.name[0]}</span>
            </p>
          ))}
        </div>
      </aside>

      <div className="cc-main">
        {tab === 'command' && (
          <div className="cc-page" key="command">
            <header className="cc-head">
              <h3>Command</h3>
              <button className="cc-ghost" onClick={() => start(null)}>
                New conversation
              </button>
            </header>
            <LiveMap step={step} stopped={stopped} seconds={seconds} onAnswer={() => setTab('questions')} />
            <section className="cc-panel cc-talk" aria-label="Conversation with Command">
              <div className="cc-log" ref={log} role="log" tabIndex={0} aria-label="Messages">
                {!task && (
                  <div className="cc-empty">
                    <p>What do you need done?</p>
                    {tasks.map((t) => (
                      <button key={t.name} className="cc-ghost" onClick={() => start(t)}>
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
                {lines.map(row)}
                {busy && (
                  <p className="cc-working">
                    <span aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <b>{step?.label}</b>
                  </p>
                )}
                {stopped && <p className="cc-muted">Stopped. Both chats stayed where they were.</p>}
              </div>
              <form className={busy ? 'cc-box is-working' : 'cc-box'} onSubmit={send}>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={140}
                  placeholder="Message Command"
                  aria-label="Message Command"
                  autoComplete="off"
                  enterKeyHint="send"
                />
                {busy && !draft.trim() ? (
                  <button type="button" className="cc-stop" aria-label="Stop" onClick={() => setStopped(true)}>
                    <Square size={13} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="submit" className="cc-send" aria-label="Send" disabled={!draft.trim()}>
                    <ArrowUp size={18} aria-hidden="true" />
                  </button>
                )}
              </form>
            </section>
          </div>
        )}

        {tab === 'questions' && (
          <div className="cc-page" key="questions">
            <header className="cc-head">
              <h3>Questions</h3>
            </header>
            {asking && task ? (
              <section className="cc-panel cc-ask">
                <p className="cc-note">
                  <i className="hue-builder" />
                  <span>
                    <b>Builder</b> on {task.name}
                  </span>
                </p>
                <h4>{task.question}</h4>
                {task.options.map((o, i) => (
                  <button key={o} className={i === 0 ? 'cc-primary' : 'cc-ghost'} onClick={() => reply(o)}>
                    {o}
                  </button>
                ))}
                <p className="cc-muted">In this demo, the first one is picked if you wait.</p>
              </section>
            ) : (
              <section className="cc-panel cc-none">
                <Check size={22} aria-hidden="true" />
                <p>Nothing is waiting on you.</p>
              </section>
            )}
          </div>
        )}

        {tab === 'office' && (
          <div className="cc-page" key="office">
            <header className="cc-head">
              <h3>Office</h3>
              <p className="cc-muted">Who is at work right now</p>
            </header>
            <div className="cc-desks">
              {pair.map((p) => (
                <section key={p.who} className={`cc-panel cc-desk hue-${p.who}`}>
                  <Figure who={p.who} pose={p.chat.pose} size={150} desk />
                  <div>
                    <h4>{p.name}</h4>
                    <p className="cc-pose">{poseWords[p.chat.pose]}</p>
                    <p className="cc-muted">{p.chat.pose === 'idle' && !step ? p.job : p.chat.doing}</p>
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {tab === 'pulls' && (
          <div className="cc-page" key="pulls">
            <header className="cc-head">
              <h3>Pull requests</h3>
            </header>
            {task && at >= 6 ? (
              <section className="cc-panel cc-pull">
                <h4>{task.name}</h4>
                <code>{task.branch}</code>
                <ul>
                  <li className="tone-ok">
                    <Check size={15} aria-hidden="true" /> Pushed to its own branch
                  </li>
                  <li className={done ? 'tone-ok' : 'tone-idle'}>
                    {done ? <Check size={15} aria-hidden="true" /> : <CircleHelp size={15} aria-hidden="true" />}
                    {done ? 'Latest commit passed review' : 'Review isn’t finished'}
                  </li>
                </ul>
                <button className="cc-primary" disabled={!done || merged} onClick={() => setMerged(true)}>
                  {merged ? 'Merged by you' : 'Merge it'}
                </button>
                <p className="cc-muted">Only a person can press this. An agent that tries gets refused.</p>
              </section>
            ) : (
              <section className="cc-panel cc-none">
                <GitPullRequest size={22} aria-hidden="true" />
                <p>No pull request yet.</p>
              </section>
            )}
          </div>
        )}

        {tab !== 'office' && (
          <button className="cc-strip" onClick={() => setTab('office')} aria-label={`Open the Office. Lead: ${poseWords[lead.pose]}. Builder: ${poseWords[builder.pose]}.`}>
            {pair.map((p) => (
              <span key={p.who}>
                <Figure who={p.who} pose={p.chat.pose} size={34} /> {poseWords[p.chat.pose]}
              </span>
            ))}
          </button>
        )}
      </div>
      </div>
    </div>
  )
}
