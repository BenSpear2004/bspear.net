// Profile, links, skills and work history.

export const profile = {
  name: 'Benjamin Spear',
  shortName: 'Ben',
  location: 'San Antonio, Texas',
  availability: 'Open to remote, Austin and Houston roles in software development, AI and data.',
  longBio: [
    'I got into computer science because I like both sides of a computer. I like picking out the parts and putting a PC together, and I like writing the software that runs on it. My wall calendar started with a pretty simple idea. I wanted one screen where my family could see what we had going on, what was for dinner and what we needed from the store. Getting that to run well on a Raspberry Pi taught me a lot about databases, syncing devices and figuring out where an app actually slows down.',
    'I used to manage a team of 15 at Domino’s, so I know what it’s like to have a line of people waiting while you’re trying to get something done. That’s how I think about my work at GH Logistics. When a recruiter can’t save a lead or someone needs to know which loads still need a check before pickup, I want to understand what they were trying to do, fix the problem and make sure it stays fixed.',
    'Lately most of my side projects involve AI. I wrote the search that helps AQUA pick the right tables, I run a voice assistant called Jarvis on my home server, and I built Central Command so my coding agents have to plan, get reviewed and stay off main. None of it is perfect. I use it, see where it breaks and fix it.',
  ],
  outsideWork:
    'I played collegiate volleyball at Kansas Wesleyan before transferring to UTSA. I still enjoy volleyball, football, RPGs, first-person shooters, building PCs and finding new uses for hardware I already own. I’m also an Eagle Scout.',
}

export const links = {
  email: 'spear.g.benjamin@gmail.com',
  github: 'https://github.com/BenSpear2004',
  linkedin: 'https://www.linkedin.com/in/benjaminspear2901/',
  // Set to null to hide the résumé buttons.
  resume: '/Benjamin_Spear_Resume.pdf' as string | null,
}

export const skillGroups = [
  {
    label: 'AI engineering',
    items: ['Retrieval (RAG)', 'BM25 and vector search', 'pgvector', 'Embeddings', 'Agent workflows', 'Claude Agent SDK', 'Ollama', 'Whisper', 'Piper', 'Evaluation sets'],
  },
  { label: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'SQL', 'C', 'PHP', 'Bash', 'HTML/CSS'] },
  {
    label: 'Frameworks',
    items: ['React', 'React Native', 'Expo', 'Vite', 'Node.js', 'Express', 'FastAPI', 'SQLAlchemy', 'Electron', 'JavaFX', 'Recharts'],
  },
  {
    label: 'Data & cloud',
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'Firestore', 'Firebase Auth', 'Cloud Functions', 'Cloud Run'],
  },
  {
    label: 'Infrastructure',
    items: ['Docker', 'Docker Compose', 'Ubuntu', 'nginx', 'systemd', 'Cloudflare Tunnel', 'Tailscale', 'Raspberry Pi', 'Git'],
  },
  { label: 'Also worked with', items: ['Home Assistant', 'Open WebUI', 'Jupyter', 'pandas', 'NumPy', 'scikit-learn', 'Godot', 'Blender'] },
]

export type Job = {
  role: string
  org: string
  place: string
  dates: string
  bullets: string[]
}

export const experience: Job[] = [
  {
    role: 'Junior Developer',
    org: 'GH Logistics',
    place: 'San Antonio, TX',
    dates: 'Nov 2026 – Present',
    bullets: [
      'Develop recruiting screens in React and TypeScript for candidate tracking, road tests, offers and onboarding.',
      'Fixed an issue that stopped recruiters from saving leads when a storage document filled up, and added a capacity check to catch it earlier.',
      'Built a queue for freight still awaiting review shortly before pickup, and added driver reminders in React Native.',
      'Restricted API responses by role, wrote browser tests and added latency charts and deployment markers to an internal monitoring dashboard.',
    ],
  },
  {
    role: 'Store Manager',
    org: 'Domino’s Pizza',
    place: 'San Antonio, TX',
    dates: 'Jan 2024 – May 2025',
    bullets: [
      'Supervised 15 employees, trained new hires and scheduled shifts.',
      'Managed inventory and reassigned staff during rushes to keep orders moving.',
    ],
  },
  {
    role: 'IT Helper',
    org: 'Kansas Wesleyan University',
    place: 'Salina, KS',
    dates: 'Aug – Dec 2022',
    bullets: [
      'Set up computers for students and staff.',
      'Troubleshot software, hardware and network connectivity issues.',
    ],
  },
]

export const education = {
  school: 'The University of Texas at San Antonio',
  program: 'B.S. in Computer Science, expected Dec 2026',
  note: 'Transferred from Kansas Wesleyan University, where I played collegiate volleyball.',
  coursework: [
    'Data structures & algorithms',
    'Systems programming',
    'Databases',
    'Web technologies',
    'Software engineering',
    'Cybersecurity',
    'Machine learning',
    'Bioinformatics',
    'Game development',
  ],
}

export const credentials = [
  {
    name: 'Python and Data Certification',
    issuer: 'The Career Accelerator',
    date: 'Dec 2025',
    url: 'https://www.credential.net/257f255f-8e94-44fb-96e1-6992dd7ef69c',
  },
  {
    name: 'Querying Data Certification',
    issuer: 'The Career Accelerator',
    date: 'Oct 2025',
    url: 'https://www.credential.net/0c7559fc-95a1-438a-af73-11ddc10777c8',
  },
  { name: 'Eagle Scout', issuer: 'Boy Scouts of America', date: '', url: '' },
  { name: 'UTSA Honor Roll', issuer: 'UTSA', date: 'May 2024', url: '' },
]
