import { Activity, CircleCheck, CircleHelp, CircleStop, Pause } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { Chat, Flow, Step } from './run'

/* Command on the left, the Lead it hands work to, and the Builder the Lead feeds. A wire moves only
   while something is really on it. */

type Point = { x: number; y: number }
type Hue = 'command' | 'lead' | 'builder'

function markOf(chat: Chat, stopped: boolean) {
  if (stopped && chat.pose !== 'done') return { Icon: CircleStop, tone: 'idle', word: 'Stopped' }
  if (chat.pose === 'done') return { Icon: CircleCheck, tone: 'ok', word: 'Done' }
  if (chat.pose === 'waiting') return { Icon: CircleHelp, tone: 'warn', word: 'Needs you' }
  if (chat.pose === 'idle') return { Icon: Pause, tone: 'idle', word: 'Waiting' }
  return { Icon: Activity, tone: 'live', word: 'Working' }
}

function Wire({ id, from, to, a, b, flow, down }: { id: string; from: Hue; to: Hue; a: Point; b: Point; flow: Flow; down?: boolean }) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const bend = down || Math.abs(a.y - b.y) > 1 ? 0 : 7
  const path = (s: Point, e: Point, k: number) =>
    down ? `M${s.x} ${s.y}C${s.x} ${my} ${e.x} ${my} ${e.x} ${e.y}` : `M${s.x} ${s.y}C${mx} ${s.y - k} ${mx} ${e.y + k} ${e.x} ${e.y}`
  const d = flow === 'back' ? path(b, a, -bend) : path(a, b, bend)
  return (
    <g>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
        <stop offset="0" className={`stop hue-${from}`} />
        <stop offset="1" className={`stop hue-${to}`} />
      </linearGradient>
      <path className={flow === 'none' ? 'wire' : 'wire is-moving'} d={d} stroke={`url(#${id})`} />
      <circle className={`dot hue-${from}`} cx={a.x} cy={a.y} r="3.5" />
      <circle className={`dot hue-${to}`} cx={b.x} cy={b.y} r="3.5" />
      {flow !== 'none' && (
        <circle className="electron" r="3">
          <animateMotion dur="1.1s" repeatCount="indefinite" path={d} />
        </circle>
      )}
    </g>
  )
}

export function LiveMap({ step, stopped, seconds, onAnswer }: { step: Step | null; stopped: boolean; seconds: number; onAnswer: () => void }) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const stacked = w < 540
  const cardH = 52
  const tight = w < 260
  const cmdW = tight ? 78 : stacked ? 86 : 96
  const gap = tight ? 20 : stacked ? 30 : 44
  const cardW = stacked ? w - cmdW - gap : (w - cmdW - gap * 2) / 2
  const height = stacked ? cardH * 2 + 24 : cardH + 8
  const top = { lead: stacked ? 0 : 4, builder: stacked ? cardH + 24 : 4 }
  const left = { lead: cmdW + gap, builder: stacked ? cmdW + gap : cmdW + gap * 2 + cardW }
  const mid = (y: number) => y + cardH / 2
  const chats = step ? ([['lead', step.lead], ['builder', step.builder]] as const) : []
  const marks = chats.map(([, c]) => markOf(c, stopped).word)
  const count = (word: string) => marks.filter((m) => m === word).length
  const summary = !step
    ? 'Nothing is running'
    : count('Needs you')
      ? '1 needs you'
      : count('Working')
        ? `${count('Working')} working`
        : stopped
          ? 'Stopped'
          : count('Done')
            ? 'Done'
            : 'Starting'
  const flow = (f: Flow): Flow => (stopped ? 'none' : f)

  return (
    <section className="cc-panel cc-map" aria-label="Live map">
      <header>
        <h4>Live map</h4>
        <p>{summary}</p>
        <ul>
          <li className="hue-lead">
            <i /> Lead
          </li>
          <li className="hue-builder">
            <i /> Builder
          </li>
        </ul>
      </header>
      <div className="cc-canvas" ref={ref} style={{ height }}>
        {step && (
          <svg width={w} height={height} aria-hidden="true">
            <Wire id={`${id}a`} from="command" to="lead" a={{ x: cmdW, y: mid(top.lead) }} b={{ x: left.lead, y: mid(top.lead) }} flow={flow(step.command)} />
            {stacked ? (
              <Wire id={`${id}b`} from="lead" to="builder" down a={{ x: left.lead + 30, y: cardH }} b={{ x: left.lead + 30, y: top.builder }} flow={flow(step.pair)} />
            ) : (
              <Wire id={`${id}b`} from="lead" to="builder" a={{ x: left.lead + cardW, y: mid(top.lead) }} b={{ x: left.builder, y: mid(top.builder) }} flow={flow(step.pair)} />
            )}
          </svg>
        )}
        <span className="cc-node-command" style={{ width: cmdW, top: mid(top.lead) }}>
          Command
        </span>
        {!step && (
          <p className="cc-map-empty" style={{ left: cmdW + 16 }}>
            Work you hand off shows here.
          </p>
        )}
        {chats.map(([who, chat]) => {
          const { Icon, tone, word } = markOf(chat, stopped)
          const asks = word === 'Needs you'
          return (
            <div key={who} className={`cc-node hue-${who} ${word === 'Working' ? 'is-working' : ''}`} style={{ left: left[who], top: top[who], width: cardW, height: cardH }}>
              <div className="cc-node-line">
                <i />
                <b>{who === 'lead' ? 'Lead' : 'Builder'}</b>
                {asks ? (
                  <button onClick={onAnswer}>Answer</button>
                ) : (
                  <span className={`tone-${tone}`}>
                    <Icon size={13} aria-hidden="true" /> {word}
                  </span>
                )}
              </div>
              <div className="cc-node-line is-doing">
                <span>{chat.doing}</span>
                <time>{seconds}s</time>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
