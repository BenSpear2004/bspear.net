import { judge } from '../../lib/guard'

/* One made-up run, from the request to a pull request a person merges. Each step says what the two
   chats are doing, which way work is moving on the map, and what is added to the conversation. */

export type Pose = 'idle' | 'thinking' | 'typing' | 'tool' | 'waiting' | 'done'
export const poseWords: Record<Pose, string> = {
  idle: 'Idle',
  thinking: 'Thinking',
  typing: 'Writing',
  tool: 'Using a tool',
  waiting: 'Waiting for your OK',
  done: 'Done',
}

export type Chat = { pose: Pose; doing: string }
export type Flow = 'none' | 'forward' | 'back'
export type Line =
  | { kind: 'you'; text: string }
  | { kind: 'command'; text: string }
  | { kind: 'note'; who: 'Lead' | 'Builder'; text: string; verdict?: 'Accept' | 'Rework' }
  | { kind: 'guard'; code: string; ok: boolean; reason: string }
  | { kind: 'question' }
  | { kind: 'pull' }
export type Step = { ms: number; label: string; lead: Chat; builder: Chat; command: Flow; pair: Flow; line?: Line; asks?: boolean }

export type Task = {
  name: string
  ask: string
  plan: string
  file: string
  branch: string
  question: string
  options: [string, string]
  finding: string
  fix: string
}

export const tasks: Task[] = [
  {
    name: 'Fix the save button',
    ask: 'The save button does nothing on slow Wi-Fi. Fix it.',
    plan: 'Plan: reproduce it, keep the form open until the save lands, add a test.',
    file: 'SaveForm.tsx',
    branch: 'fix/save-button',
    question: 'If a save fails, should the form keep what was typed?',
    options: ['Keep it and show an error', 'Clear the form'],
    finding: 'A double tap still saves twice.',
    fix: 'Turned the button off while it saves and tested a double tap.',
  },
  {
    name: 'Add a dark mode',
    ask: 'Add a dark mode to the settings page.',
    plan: 'Plan: move the colors into tokens, add the switch, check contrast.',
    file: 'settings.css',
    branch: 'feat/dark-mode',
    question: 'What should it start on for someone new?',
    options: ['Match their computer', 'Always start light'],
    finding: 'Gray text on cards is too faint in dark.',
    fix: 'Raised the contrast and added a check for it.',
  },
  {
    name: 'Speed up a page',
    ask: 'The orders page takes four seconds to load.',
    plan: 'Plan: time it, find the slow query, fix it, time it again.',
    file: 'orders.ts',
    branch: 'fix/orders-speed',
    question: 'Can the page load 50 orders at a time?',
    options: ['Yes, 50 at a time', 'No, load them all'],
    finding: 'It’s faster, but nothing stops it from coming back.',
    fix: 'Added a test that fails if the page runs too many queries.',
  },
]

/** A run for something a visitor typed. */
export function taskFor(ask: string): Task {
  const known = tasks.find((t) => t.ask === ask)
  if (known) return known
  const slug = ask.toLowerCase().replace(/[^a-z0-9]+/g, '-').split('-').filter(Boolean).slice(0, 4).join('-').slice(0, 28)
  return {
    name: ask.length > 44 ? `${ask.slice(0, 43)}…` : ask,
    ask,
    plan: 'Plan: read the code it touches, make the smallest change that works, add a test.',
    file: 'the first file',
    branch: `feat/${slug || 'your-request'}`,
    question: 'Should this go out in one pull request?',
    options: ['One is fine', 'Split it up'],
    finding: 'It works, but one case has no test.',
    fix: 'Added the missing test.',
  }
}

const rest: Chat = { pose: 'idle', doing: 'Not its turn yet' }
const guard = (code: string): Line => ({ kind: 'guard', code, ...judge(code) })

export function stepsFor(t: Task): Step[] {
  const review: Chat = { pose: 'tool', doing: 'Reading the changes' }
  const waits: Chat = { pose: 'waiting', doing: 'Waiting on your answer' }
  const watch: Chat = { pose: 'idle', doing: 'Waiting on the Builder' }
  return [
    { ms: 1500, label: 'Reading your message', lead: rest, builder: rest, command: 'none', pair: 'none', line: { kind: 'you', text: t.ask } },
    { ms: 1900, label: 'Handing it off', lead: { pose: 'thinking', doing: 'Reading the request' }, builder: rest, command: 'forward', pair: 'none', line: { kind: 'command', text: 'I’m giving this to a Lead and a Builder. You’ll get one pull request back.' } },
    { ms: 2300, label: 'Lead is planning', lead: { pose: 'typing', doing: 'Writing the plan' }, builder: rest, command: 'none', pair: 'none', line: { kind: 'note', who: 'Lead', text: t.plan } },
    { ms: 2300, label: 'Builder is writing', lead: watch, builder: { pose: 'typing', doing: `Editing ${t.file}` }, command: 'none', pair: 'forward' },
    { ms: 2700, label: 'Guard blocked a push', lead: watch, builder: { pose: 'tool', doing: 'git push origin main' }, command: 'none', pair: 'none', line: guard('git push origin main') },
    { ms: 2100, label: 'Builder is pushing', lead: watch, builder: { pose: 'tool', doing: `git push -u origin ${t.branch}` }, command: 'none', pair: 'none', line: guard(`git push -u origin ${t.branch}`) },
    { ms: 12000, label: 'Waiting on you', lead: watch, builder: waits, command: 'none', pair: 'none', line: { kind: 'question' }, asks: true },
    { ms: 2000, label: 'Builder is writing', lead: watch, builder: { pose: 'typing', doing: 'Using your answer' }, command: 'none', pair: 'none' },
    { ms: 2300, label: 'Lead is reviewing', lead: review, builder: { pose: 'idle', doing: 'Waiting on the review' }, command: 'none', pair: 'back' },
    { ms: 2300, label: 'Sent back to the Builder', lead: watch, builder: { pose: 'typing', doing: 'Fixing what the review found' }, command: 'none', pair: 'forward', line: { kind: 'note', who: 'Lead', text: t.finding, verdict: 'Rework' } },
    { ms: 2200, label: 'Lead is reviewing again', lead: review, builder: { pose: 'idle', doing: 'Waiting on the review' }, command: 'none', pair: 'back', line: { kind: 'note', who: 'Builder', text: t.fix } },
    { ms: 1700, label: 'Reporting back', lead: { pose: 'done', doing: 'Passed the latest commit' }, builder: { pose: 'done', doing: 'Pull request is ready' }, command: 'back', pair: 'none', line: { kind: 'note', who: 'Lead', text: 'Checked the latest commit. Nothing left to fix.', verdict: 'Accept' } },
    { ms: 0, label: 'Done', lead: { pose: 'done', doing: 'Passed the latest commit' }, builder: { pose: 'done', doing: 'Pull request is ready' }, command: 'none', pair: 'none', line: { kind: 'pull' } },
  ]
}
