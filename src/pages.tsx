import { motion, useReducedMotion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GuardDemo, JarvisDemo, RetrievalDemo } from './components/Ai'
import { Benchmarks, CleanUp, CoinFlips, DataSection, QueryBuilder, Sparkline } from './components/Data'
import { Hero } from './components/Hero'
import { ArrowIcon, GitHubIcon, LinkedInIcon, MailIcon } from './components/Icons'
import { Race } from './components/Race'
import { Rise } from './components/Rise'
import { About, Experience, Marquee } from './components/Story'
import { demos } from './components/demoMap'
import { MoreWork, Work } from './components/Work'
import { featured, moreWork } from './data/projects'
import { credentials, links, profile } from './data/site'

function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Benjamin Spear` : 'Benjamin Spear · Junior Developer'
  }, [title])
}

function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  const still = useReducedMotion()
  return (
    <header className="phead">
      <div className="wrap">
        <p className="kicker">{kicker}</p>
        <h1 aria-label={title}>
          {title.split(' ').map((w, i) => (
            <span className="word" key={i} aria-hidden="true">
              <motion.span
                initial={still ? false : { y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.35 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>
        {children && <div className="phead-sub">{children}</div>}
      </div>
    </header>
  )
}

/* ---------- Home ---------- */
const proof = [
  {
    figure: '10 s',
    text: 'First sync on my family’s wall calendar. It took 89.6 seconds until I found the slow part.',
    to: '/work/wall-calendar',
    cta: 'See how',
  },
  {
    figure: '1.8 ms',
    text: 'Median time for the search I wrote for AQUA to pick tables out of a 512-table test catalog.',
    to: '/ai',
    cta: 'Try the search',
  },
  {
    figure: '980+',
    text: 'Automated tests in Central Command, the app that keeps my coding agents in line.',
    to: '/work/central-command',
    cta: 'Watch a run',
  },
  {
    figure: '15',
    text: 'People I managed as a store manager at Domino’s, before I wrote software for a living.',
    to: '/experience',
    cta: 'See my experience',
  },
]

function Proof() {
  return (
    <section className="proof" aria-labelledby="proof-t">
      <div className="wrap">
        <Rise>
          <h2 className="big" id="proof-t">
            I check my work. Here are the numbers.
          </h2>
        </Rise>
        <ul>
          {proof.map((p) => (
            <li key={p.figure}>
              <Rise>
                <Link to={p.to}>
                  <b>{p.figure}</b>
                  <span>{p.text}</span>
                  <span className="offer-cta">
                    {p.cta} <ArrowIcon size={16} />
                  </span>
                </Link>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function AiTeaser() {
  return (
    <section className="ai-teaser" aria-labelledby="ai-t">
      <div className="wrap">
        <Rise>
          <h2 className="big" id="ai-t">
            My agents can’t push to main. Try it.
          </h2>
          <p className="dsec-text">
            AI helps me write code, so I built the thing that keeps it honest. Every command an agent wants to run gets read
            first. See if you can sneak one past it.
          </p>
        </Rise>
        <Rise delay={0.08}>
          <GuardDemo />
        </Rise>
        <Rise>
          <Link className="btn solid" to="/ai">
            See my AI work
          </Link>
        </Rise>
      </div>
    </section>
  )
}

const offers = [
  {
    title: 'AI that shows its work',
    text: 'Search over your own data, answers people can check, and agents with limits on what they can touch.',
    to: '/ai',
    cta: 'See my AI work',
  },
  {
    title: 'Tools your team will actually use',
    text: 'Internal web apps, forms and dashboards, built around how people already work. It’s what I do every day at GH Logistics.',
    to: '/experience',
    cta: 'See my experience',
  },
  {
    title: 'Answers from your data',
    text: 'I write the SQL, clean up the messy export and turn it into a chart someone can read in ten seconds.',
    to: '/data',
    cta: 'Try the data demos',
  },
  {
    title: 'Something that stays running',
    text: 'Touchscreens, servers, Docker and deploys. This site and my voice assistant run on a server I set up at home.',
    to: '/work',
    cta: 'See all my work',
  },
]

function Offer() {
  return (
    <section className="offer" aria-labelledby="offer-t">
      <div className="wrap">
        <Rise>
          <h2 className="big" id="offer-t">
            What I can build for you
          </h2>
        </Rise>
        <ul className="offer-grid">
          {offers.map((o, i) => (
            <li key={o.title}>
              <Rise delay={i * 0.07}>
                <Link to={o.to} className="offer-card">
                  <span className="offer-n">0{i + 1}</span>
                  <h3>{o.title}</h3>
                  <p>{o.text}</p>
                  <span className="offer-cta">
                    {o.cta} <ArrowIcon size={16} />
                  </span>
                </Link>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function DataTeaser() {
  return (
    <section className="teaser" aria-labelledby="teaser-t">
      <Sparkline />
      <div className="wrap">
        <Rise>
          <h2 className="big" id="teaser-t">
            I’m good with data, too.
          </h2>
          <p>
            Ask a question of 600 pizza orders, watch a messy table clean itself up and see 100,000 coin-flip runs settle
            onto the math.
          </p>
          <Link className="btn solid" to="/data">
            Play with the data
          </Link>
        </Rise>
      </div>
    </section>
  )
}

function Doors() {
  return (
    <section className="doors" aria-label="More about me">
      <div className="wrap">
        <Link to="/about" className="door door-photo">
          <img src="/ben.jpg" alt="" width={570} height={750} loading="lazy" />
          <span>
            <b>About me</b>
            Who I am outside the code
          </span>
        </Link>
        <Link to="/experience" className="door">
          <span>
            <b>Experience</b>
            Where I’ve worked and what I studied
          </span>
          <ArrowIcon size={28} />
        </Link>
        <Link to="/work" className="door">
          <span>
            <b>All my work</b>
            {featured.length + moreWork.length} projects, from AI agents to games
          </span>
          <ArrowIcon size={28} />
        </Link>
      </div>
    </section>
  )
}

export function Home() {
  useTitle('')
  return (
    <>
      <Hero />
      <Marquee />
      <Proof />
      <Work />
      <AiTeaser />
      <Race />
      <Offer />
      <DataTeaser />
      <Doors />
    </>
  )
}

/* ---------- Work ---------- */
const tileWord = { central: 'Plan, build, review', aqua: 'English → SQL', calendar: '9× faster' }
const count = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']

export function WorkPage() {
  useTitle('Work')
  return (
    <>
      <PageHead kicker="Work" title="Things I’ve built.">
        <p>Three you can play with, and {count[moreWork.length] ?? moreWork.length} more from school and home.</p>
      </PageHead>
      <section className="tiles" aria-label="Featured projects">
        <div className="wrap">
          {featured.map((p, i) => (
            <Rise key={p.id} delay={i * 0.08}>
              <Link to={`/work/${p.slug}`} className={`tile tile-${p.id}`}>
                <span className="tile-word" aria-hidden="true">
                  {tileWord[p.id]}
                </span>
                <span className="tile-copy">
                  <b>{p.name}</b>
                  <span>{p.kicker}</span>
                  <span className="offer-cta">
                    Open the project <ArrowIcon size={16} />
                  </span>
                </span>
              </Link>
            </Rise>
          ))}
        </div>
      </section>
      <MoreWork filters />
    </>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const at = featured.findIndex((p) => p.slug === slug)
  const p = featured[at]
  useTitle(p ? p.name : 'Not found')
  if (!p) return <NotFound />
  const Demo = demos[p.id]
  const next = featured[(at + 1) % featured.length]
  const story = [
    ['The problem', p.problem],
    ['What I built', p.summary],
    ['My part', p.role],
    ['The hard part', p.challenge],
    ['How it turned out', p.result],
  ]
  return (
    <>
      <PageHead kicker={`${p.kicker}, ${p.period}`} title={p.name}>
        <p>{p.hook}</p>
        <div className="actions">
          {p.live && (
            <a className="btn solid" href={p.live} target="_blank" rel="noopener noreferrer">
              Visit {p.name}
            </a>
          )}
          {p.repo && (
            <a className="btn" href={p.repo} target="_blank" rel="noopener noreferrer">
              See the code
            </a>
          )}
        </div>
        {p.live && <p className="fine">AQUA opens on its sign-in page. You’ll need an account to go further.</p>}
      </PageHead>
      <section className="pdemo">
        <div className="wrap">
          <Rise>
            <Demo />
            <p className="demo-note">Interactive recreation with made-up data. Go ahead and click it.</p>
          </Rise>
        </div>
      </section>
      <section className="pstory">
        <div className="wrap">
          <ol>
            {story.map(([h, text], i) => (
              <li key={h}>
                <Rise>
                  <span className="offer-n">0{i + 1}</span>
                  <h2>{h}</h2>
                  <p>{text}</p>
                </Rise>
              </li>
            ))}
          </ol>
          <Rise>
            <aside className="pfacts">
              <h2>What it does</h2>
              <ul className="ticks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <h2>Built with</h2>
              <ul className="tags">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h2>Status</h2>
              <p>{p.status}</p>
            </aside>
          </Rise>
        </div>
      </section>
      {p.metrics && (
        <DataSection title="Measured, not guessed" text="I timed it before and after each change, on the same hardware.">
          <Benchmarks />
        </DataSection>
      )}
      <section className="pnext">
        <div className="wrap">
          <Link to={`/work/${next.slug}`}>
            <span>Next project</span>
            <b>
              {next.name} <ArrowIcon size={40} />
            </b>
          </Link>
        </div>
      </section>
    </>
  )
}

/* ---------- AI ---------- */
const habits = [
  {
    title: 'Plan before code',
    text: 'One agent plans and reviews. A different one writes the code. Each run starts with a plan I can read.',
  },
  {
    title: 'Limits, not trust',
    text: 'Commands are checked before they run. Merging, deploying and secrets stay with a person.',
  },
  {
    title: 'A review it can fail',
    text: 'A run ends only when the latest commit passes review. If something is wrong, it goes back.',
  },
  {
    title: 'Measure the change',
    text: 'For AQUA’s search I wrote a check that compares old and new on questions held back for testing. Lower accuracy fails. So does getting more than 20% slower.',
  },
]

export function AiPage() {
  useTitle('AI')
  return (
    <>
      <PageHead kicker="AI engineering" title="AI you can check.">
        <p>
          I build the parts around the model: what it gets to see, what it’s allowed to do and how you know the answer is
          right. Here are three I’ve made, and you can try each one.
        </p>
      </PageHead>
      <DataSection
        title="Find the right tables first"
        text="A model can’t write good SQL if it’s looking at the wrong tables. For AQUA, I wrote a search that ranks them two ways, combines the lists and adds whatever is needed to join them."
      >
        <RetrievalDemo />
        <p className="after">
          <Link className="link" to="/work/aqua">
            More about AQUA <ArrowIcon size={15} />
          </Link>
          <span>On a made-up catalog of 512 tables it found all four targets, with a median of 1.8 ms. That tests the search, not a model’s accuracy.</span>
        </p>
      </DataSection>
      <DataSection
        title="Read every command before it runs"
        text="My coding agents work inside an app I built called Central Command. Its guard judges what a command would really do, not which words are in it."
      >
        <GuardDemo />
        <p className="after">
          <Link className="link" to="/work/central-command">
            Watch a whole run <ArrowIcon size={15} />
          </Link>
        </p>
      </DataSection>
      <DataSection
        title="Hey Jarvis"
        text="My voice assistant runs on a server at home and controls the living room TV. It checks twice that it heard its name before it starts listening."
      >
        <JarvisDemo />
      </DataSection>
      <section className="dsec habits">
        <div className="wrap">
          <Rise>
            <h2>How I work with AI</h2>
          </Rise>
          <ul>
            {habits.map((h, i) => (
              <li key={h.title}>
                <Rise delay={(i % 2) * 0.07}>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

/* ---------- Data ---------- */
const dataCreds = credentials.filter((c) => c.name.includes('Data'))

export function DataPage() {
  useTitle('Data')
  return (
    <>
      <div className="data-head">
        <Sparkline />
        <PageHead kicker="Data" title="Good with data.">
          <p>
            I like the part where a pile of rows turns into an answer. Everything on this page runs live in your browser,
            on made-up data, so go ahead and poke at it.
          </p>
        </PageHead>
      </div>
      <DataSection
        title="Ask a question, get the SQL"
        text="Pick what you want to know. I’ll write the query, run it and chart the result."
      >
        <QueryBuilder />
      </DataSection>
      <DataSection
        title="Clean it before you trust it"
        text="Real exports are messy. Names in three styles, dates in four, a duplicate and a blank. Here’s how I’d fix one."
      >
        <CleanUp />
      </DataSection>
      <DataSection
        title="Check it against the math"
        text="From my statistics notebooks: flip 16 coins, count the heads, and do it 100,000 times. The bars should land on the dots."
      >
        <CoinFlips />
      </DataSection>
      <DataSection
        title="Measure before and after"
        text="These are real numbers from my wall calendar. I timed the slow parts, changed them and timed them again."
      >
        <Benchmarks />
      </DataSection>
      <section className="dsec dcreds">
        <div className="wrap">
          <Rise>
            <h2>What backs it up</h2>
          </Rise>
          <ul className="offer-grid">
            {dataCreds.map((c) => (
              <li key={c.name}>
                <a className="offer-card" href={c.url} target="_blank" rel="noopener noreferrer">
                  <span className="offer-n">{c.date}</span>
                  <h3>{c.name}</h3>
                  <p>{c.issuer}</p>
                  <span className="offer-cta">
                    View the credential <ArrowIcon size={16} />
                  </span>
                </a>
              </li>
            ))}
            <li>
              <Link className="offer-card" to="/work/aqua">
                <span className="offer-n">Project</span>
                <h3>AQUA</h3>
                <p>A team project that turns plain-English questions into SQL and shows its work.</p>
                <span className="offer-cta">
                  Open the project <ArrowIcon size={16} />
                </span>
              </Link>
            </li>
            <li>
              <Link className="offer-card" to="/work">
                <span className="offer-n">Coursework</span>
                <h3>Statistics and ML notebooks</h3>
                <p>Simulations, probability and machine learning from my classes at UTSA.</p>
                <span className="offer-cta">
                  See all my work <ArrowIcon size={16} />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}

/* ---------- About, Experience, Contact ---------- */
export function AboutPage() {
  useTitle('About')
  return <About />
}

export function ExperiencePage() {
  useTitle('Experience')
  return (
    <>
      <PageHead kicker="Experience" title="Where I’ve worked.">
        <p>{profile.availability}</p>
        {links.resume && (
          <div className="actions">
            <a className="btn solid" href={links.resume} download>
              Download résumé
            </a>
          </div>
        )}
      </PageHead>
      <Experience />
    </>
  )
}

export function ContactPage() {
  useTitle('Contact')
  const ways = [
    { icon: <MailIcon />, name: 'Email', text: links.email, href: `mailto:${links.email}` },
    { icon: <LinkedInIcon />, name: 'LinkedIn', text: 'Connect or message me', href: links.linkedin },
    { icon: <GitHubIcon />, name: 'GitHub', text: 'See what I’m working on', href: links.github },
  ]
  return (
    <>
      <PageHead kicker="Contact" title="Say hello.">
        <p>{profile.availability} Email is the fastest way to reach me.</p>
      </PageHead>
      <section className="ways">
        <div className="wrap">
          <ul className="offer-grid">
            {ways.map((w, i) => (
              <li key={w.name}>
                <Rise delay={i * 0.07}>
                  <a className="offer-card" href={w.href} {...(w.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span className="offer-n">{w.icon}</span>
                    <h3>{w.name}</h3>
                    <p>{w.text}</p>
                  </a>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  useTitle('Not found')
  return (
    <PageHead kicker="404" title="Nothing here.">
      <p>That page doesn’t exist.</p>
      <div className="actions">
        <Link className="btn solid" to="/">
          Back to the start
        </Link>
      </div>
    </PageHead>
  )
}
