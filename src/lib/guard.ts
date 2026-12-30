/* A small version of the command guard in Central Command. It splits a shell line into the
   commands it would really run, then judges each one. Words inside quotes are only text,
   so a commit message may mention a force push without being one. */

export type Verdict = { ok: boolean; reason: string }

const MERGE = 'Merging is a person’s job. The chat hands over a link instead.'
const APPROVE = 'An AI can leave a comment. It can’t approve its own work.'
const FORCE = 'A force push can wipe out someone’s work. Add a new commit instead.'
const MAIN = 'Nothing goes straight to main. Push a branch and open a pull request.'
const UNNAMED = 'Name the branch, so it can’t land on main by accident.'
const REBASE = 'Rebasing rewrites history. Merge main into the branch instead.'
const SECRET = 'That file holds secrets. Read the example file instead.'
const DEPLOY = 'Deploys are a person’s call. The chat only says it’s ready.'
const RELEASE = 'Releases aren’t cut by a chat.'
const DATABASE = 'Database changes don’t get pushed by a chat.'

type Read = { parts: string[][]; inner: string[] }

/* Words, quotes, separators and $(…) of a bash line. */
function read(line: string): Read {
  const parts: string[][] = [[]]
  const inner: string[] = []
  let word = ''
  let started = false
  let quote = ''
  const endWord = () => {
    if (started) parts[parts.length - 1].push(word)
    word = ''
    started = false
  }
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quote !== "'" && ((c === '$' && line[i + 1] === '(') || c === '`')) {
      const open = c === '`' ? i + 1 : i + 2
      let end = open
      if (c === '`') while (end < line.length && line[end] !== '`') end++
      else for (let depth = 1; end < line.length; end++) if ((depth += line[end] === '(' ? 1 : line[end] === ')' ? -1 : 0) === 0) break
      inner.push(line.slice(open, end))
      word += '$'
      started = true
      i = end
    } else if (quote) {
      if (c === quote) quote = ''
      else if (c === '\\' && quote === '"' && i + 1 < line.length) word += line[++i]
      else word += c
    } else if (c === '"' || c === "'") {
      quote = c
      started = true
    } else if (c === '\\' && i + 1 < line.length) {
      word += line[++i]
      started = true
    } else if (c === '#' && !started) break
    else if (/\s/.test(c)) {
      endWord()
      if (c === '\n') parts.push([])
    } else if (/[;&|(){}]/.test(c)) {
      endWord()
      parts.push([])
    } else {
      word += c
      started = true
    }
  }
  endWord()
  return { parts: parts.filter((p) => p.length > 0), inner }
}

const isSecret = (word: string) => /(^|[/<])\.env(\.(?!example$|sample$)[\w-]+)?$/.test(word)
const READERS = new Set(['cat', 'less', 'more', 'head', 'tail', 'bat', 'grep', 'sed', 'awk', 'cp', 'source', '.', 'strings'])

function judgePart(words: string[]): string | null {
  let w = [...words]
  // Look past what only wraps the real command.
  while (w.length > 1 && (/^\w+=/.test(w[0]) || ['sudo', 'env', 'command', 'time', 'nohup', 'exec', 'npx', 'timeout', 'xargs'].includes(w[0]))) {
    const wrapper = w[0]
    w = w.slice(1)
    if (!wrapper.includes('=')) while (w.length > 1 && w[0].startsWith('-')) w = w.slice(1)
    if (wrapper === 'timeout') w = w.slice(1)
  }
  const head = (w[0] ?? '').split('/').pop()!.toLowerCase()
  let rest = w.slice(1)
  if (['bash', 'sh', 'zsh'].includes(head) && rest[0]?.endsWith('c') && rest[1]) return refusal(rest[1])
  if (head === 'eval') return refusal(rest.join(' '))

  if (head === 'git') {
    while (rest[0]?.startsWith('-')) rest = rest.slice(['-C', '-c'].includes(rest[0]) ? 2 : 1)
    const [sub, ...args] = rest
    const names = args.filter((a) => !a.startsWith('-'))
    if (sub === 'push') {
      if (args.some((a) => /^--(force|mirror)/.test(a) || /^-[a-z]*f/.test(a)) || names.slice(1).some((r) => r.startsWith('+'))) return FORCE
      if (args.includes('--all')) return MAIN
      const refs = names.slice(1)
      if (refs.some((r) => /^(refs\/heads\/)?(main|master)$/i.test(r.split(':').pop()!))) return MAIN
      if (refs.length === 0 || refs.some((r) => r === 'HEAD')) return UNNAMED
    }
    if (sub === 'rebase' && !args.includes('--abort')) return REBASE
    if (sub === 'pull' && args.some((a) => a.startsWith('--rebase') || a === '-r')) return REBASE
    if (['add', 'show'].includes(sub) && names.some(isSecret)) return SECRET
    return null
  }
  if (head === 'gh') {
    if (rest[0] === 'pr' && rest[1] === 'merge') return MERGE
    if (rest[0] === 'pr' && rest[1] === 'review' && rest.some((a) => a === '--approve' || a === '-a')) return APPROVE
    if (rest[0] === 'release' && rest[1] === 'create') return RELEASE
    return null
  }
  if (READERS.has(head) && rest.some(isSecret)) return SECRET
  if (['npm', 'pnpm', 'yarn'].includes(head)) {
    if (rest[0] === 'publish') return RELEASE
    if (rest.some((a) => /^deploy(:|$)/.test(a))) return DEPLOY
  }
  if (['firebase', 'vercel', 'netlify', 'wrangler', 'gcloud', 'fly', 'flyctl'].includes(head) && (rest.includes('deploy') || rest.includes('--prod'))) return DEPLOY
  if (['terraform', 'tofu'].includes(head) && ['apply', 'destroy'].includes(rest[0])) return DEPLOY
  if (['prisma', 'supabase', 'drizzle-kit'].includes(head) && rest.includes('push')) return DATABASE
  return null
}

function refusal(line: string): string | null {
  const { parts, inner } = read(line)
  for (const part of parts) {
    const no = judgePart(part)
    if (no) return no
  }
  for (const line of inner) {
    const no = refusal(line)
    if (no) return no
  }
  return null
}

export function judge(line: string): Verdict {
  const no = refusal(line)
  return no ? { ok: false, reason: no } : { ok: true, reason: 'Nothing here can land, ship or leak anything.' }
}
