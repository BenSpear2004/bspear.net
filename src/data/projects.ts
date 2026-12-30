// Project copy. Leave a field undefined to hide it on the site.

export type Metric = { label: string; before: number; after: number; unit: string }

export type FeaturedProject = {
  id: 'central' | 'aqua' | 'calendar'
  slug: string
  problem: string
  name: string
  kicker: string
  hook: string
  summary: string
  role: string
  stack: string[]
  features: string[]
  challenge: string
  result: string
  metrics?: Metric[]
  status: string
  period: string
  repo?: string
  live?: string
}

export const featured: FeaturedProject[] = [
  {
    id: 'central',
    slug: 'central-command',
    problem:
      'I had several coding agents working at once. Each one could write code fast, and each one could also skip a test, push to the wrong branch or stop and wait for me without saying so.',
    name: 'Central Command',
    kicker: 'Personal project, AI agents',
    hook: 'I run several coding agents at once. I wanted them to plan first, check each other and never touch main.',
    summary:
      'A Windows desktop app where I send in a request and two agents take it on. The Lead plans the work and reviews it. The Builder writes the code. I watch the run live, answer questions in one place and pick up a finished pull request.',
    role: 'Solo. I designed the workflow and built the app, the command guard and the review loop.',
    stack: ['Electron', 'TypeScript', 'React', 'Vite', 'Claude Agent SDK', 'CodeMirror', 'On-device speech model', 'Node test runner'],
    features: [
      'A Lead and Builder pair on every request',
      'A guard that reads each shell command before it runs',
      'Runs finish only when the latest commit passes review',
      'Work pauses when the computer runs low on memory',
      'Offline dictation and a filter that hides emails and phone numbers',
    ],
    challenge:
      'Judging a command by what it would really run. A commit message can mention a force push and be fine, while the same words inside another command are the real thing. The guard reads the whole line, including quotes and nested commands, and then decides.',
    result:
      'It has more than 980 automated tests, many of them commands the guard has to allow or refuse. It started as a small dashboard that only showed which session was waiting on me.',
    status: 'Working app, private repo. I’m happy to walk you through it.',
    period: 'Nov – Dec 2026',
  },
  {
    id: 'aqua',
    slug: 'aqua',
    problem:
      'Getting an answer out of a database usually means knowing SQL or waiting on someone who does. And when a tool answers for you, you can’t tell how it got there.',
    name: 'AQUA',
    kicker: 'Team project, AI + databases',
    hook: 'When I ask a database a question, I want to see how it got the answer. That’s why AQUA shows the SQL.',
    summary:
      'Ask a database a question in plain English and get the answer, the data and the SQL behind it. Our team started with a banking assistant and grew it into a broader question-answering app with saved work and charts.',
    role:
      'I set up hosting and wrote the hybrid search that helps pick which tables the model gets to see. I also worked on private workspaces, saved prompts, mobile sessions and Google sign-in safeguards.',
    stack: ['React', 'Vite', 'Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'Plotly', 'Docker Compose', 'Ubuntu', 'Ollama', 'Cloudflare Tunnel'],
    features: [
      'Plain-English questions with the generated SQL shown',
      'Table search that combines keywords and embeddings',
      'Saved prompts and private projects',
      'Optional charts and query cancellation',
      'Authentication and session management',
    ],
    challenge:
      'Preserving session and origin checks through sign-in redirects while keeping separate workspaces isolated. The hosting side meant container startup, DNS and proxy configuration on a self-hosted Ubuntu server.',
    result:
      'At the team’s release checkpoint, 1,635 backend cases, 528 frontend tests and 42 browser gates passed. Those are team numbers.',
    status: 'Team project',
    period: 'Sep – Nov 2026',
    repo: 'https://github.com/drewUTSA/Aqua',
    live: 'https://aqua-ai.us',
  },
  {
    id: 'calendar',
    slug: 'wall-calendar',
    problem:
      'Our family plans lived in three phone calendars, a paper list on the fridge and a group chat. Nobody could see the whole week in one place.',
    name: 'Touchscreen Wall Calendar',
    kicker: 'Personal project, Raspberry Pi 4B',
    hook: 'My calendar worked with a handful of events. I wanted to know what would happen with 10,000.',
    summary:
      'A shared family organizer for calendars, tasks, meals, lists and photos on one touchscreen in the house. I built the local app, then added a central service so multiple devices stay in sync.',
    role: 'Solo. I built the UI, APIs, data model, sync and kiosk setup.',
    stack: ['React', 'TypeScript', 'Vite', 'Node.js', 'Express', 'SQLite', 'PostgreSQL', 'Docker', 'nginx', 'Chromium kiosk'],
    features: [
      'Google Calendar and weather integrations',
      'Photo albums with cached thumbnails',
      'Device pairing, household access and ordered updates',
      'Daily backups and kiosk recovery',
    ],
    challenge:
      'Keeping replicas consistent during retries without weakening SQLite durability. I used ordered changes, transaction boundaries and receipts so repeated writes are recognized instead of applied twice.',
    result:
      'All 27 security integration tests passed. Initial sync dropped from 89.6 s to 10.0 s in a controlled ARM64 test.',
    metrics: [
      { label: 'Initial device sync', before: 89.6, after: 10.0, unit: 's' },
      { label: 'Process 10,000 month-view events', before: 1211.71, after: 43.64, unit: 'ms' },
    ],
    status: 'Running on my own hardware',
    period: '2026',
  },
]

export type Project = {
  name: string
  summary: string
  stack: string[]
  tags: string[]
  note: string
  period?: string
  repo?: string
  page?: string
}

export const moreWork: Project[] = [
  {
    name: 'Jarvis',
    summary: 'A voice assistant that runs on my home server. Say “Hey Jarvis” and it finds a game, changes the channel or turns the TV down.',
    stack: ['Python', 'Home Assistant', 'openWakeWord', 'Whisper', 'Piper', 'Docker'],
    tags: ['AI', 'Infrastructure'],
    note: 'It checks twice that it heard its name before it listens, so other voices don’t set it off.',
    period: '2026',
    page: '/ai',
  },
  {
    name: 'Ubuntu Home Server',
    summary: 'A spare PC turned into a Linux host for team development, containers and local AI experiments.',
    stack: ['Ubuntu Server', 'Docker', 'Tailscale', 'Cloudflare Tunnel', 'Ollama'],
    tags: ['Infrastructure'],
    note: 'Diagnosed host filtering, routing and container startup as separate problems.',
    period: '2026',
  },
  {
    name: 'SakuraDB',
    summary: 'A Java desktop app for browsing a restaurant menu, building a cart and checking out against stored records.',
    stack: ['Java', 'JavaFX', 'FXML', 'MySQL'],
    tags: ['Desktop', 'School'],
    note: 'I built the JavaFX interface, database-backed menu and caching to keep navigation fast.',
    period: '2025',
    repo: 'https://github.com/BenSpear2004/-SakuraApp',
  },
  {
    name: 'Genome Repeat Discovery',
    summary: 'Finds exact repeated strings in bacterial and human DNA using suffix arrays and longest common prefixes.',
    stack: ['Suffix arrays', 'LCP', 'Runtime analysis'],
    tags: ['Algorithms', 'School'],
    note: 'Separated the cost of building the index from the cost of the repeat search.',
    period: '2026',
  },
  {
    name: 'Statistics & ML Notebooks',
    summary: 'Simulation, visualization and regression experiments, including 100,000 simulated sequences of 16 coin flips checked against theory.',
    stack: ['Python', 'Jupyter', 'NumPy', 'SciPy', 'pandas', 'scikit-learn'],
    tags: ['Data', 'School'],
    note: 'Compared empirical CDFs and model fits against theoretical results.',
    period: '2026',
  },
  {
    name: 'JavaFX Pokédex',
    summary: 'Browse records from a public API and save them locally, refreshing entries without creating duplicates.',
    stack: ['Java', 'JavaFX', 'SQLite', 'PokeAPI'],
    tags: ['Desktop'],
    note: 'Used UPSERT so a refresh updates the saved record in place.',
  },
  {
    name: 'Haunted House Dodge',
    summary: 'A 2D game where the player dodges enemies and collects three treasures to unlock the final chest.',
    stack: ['Godot 4'],
    tags: ['Game', 'School'],
    note: 'Built player controls, enemy interactions and the win state.',
    period: '2026',
  },
  {
    name: 'Personal Site & Contact System',
    summary: 'A multi-page site with shared navigation, form validation, password hashing and a database-backed contact form.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'PHP', 'SQL'],
    tags: ['Web', 'School'],
    note: 'Kept the database logic in one place across every page.',
    period: '2026',
  },
  {
    name: 'Linux HTTPS Lab',
    summary: 'Configured nginx to serve traffic over TLS with a generated certificate to learn how HTTPS works end to end.',
    stack: ['Linux', 'nginx', 'OpenSSL'],
    tags: ['Infrastructure', 'School'],
    note: 'Lab exercise, not a production certificate.',
  },
]
