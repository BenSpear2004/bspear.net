import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

const BEFORE = 89.6
const AFTER = 10

/* Scrolling runs the clock. The new sync finishes early; the old one makes you wait. */
export function Race() {
  const ref = useRef<HTMLElement>(null)
  const still = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const time = useTransform(scrollYProgress, [0.04, 0.86], [0, BEFORE], { clamp: true })
  const clock = useTransform(time, (t) => (still ? BEFORE : t).toFixed(1))
  const fast = useTransform(time, (t) => (still ? 1 : Math.min(t / AFTER, 1)))
  const slow = useTransform(time, (t) => (still ? 1 : t / BEFORE))
  const fastNote = useTransform(time, (t): string => (still || t >= AFTER ? 'Done in 10.0 s' : 'Syncing'))
  const slowNote = useTransform(time, (t): string =>
    still || t >= BEFORE ? 'Done in 89.6 s' : t > 60 ? 'Nearly there' : t > AFTER ? 'Still going' : 'Syncing',
  )
  const after = useTransform(scrollYProgress, [0.86, 0.94], [0, 1])
  const afterY = useTransform(scrollYProgress, [0.86, 0.94], [30, 0])

  return (
    <section className={still ? 'race race-still' : 'race'} ref={ref} aria-labelledby="race-title">
      <div className="race-pin">
        <div className="wrap">
          <div className="race-top">
            <h2 id="race-title">I made my calendar’s first sync nine times faster.</h2>
            <p className="race-clock" aria-hidden="true">
              <motion.span>{clock}</motion.span>
              <small>s</small>
            </p>
          </div>
          <p className="sr-only">
            Initial sync time dropped from 89.6 seconds to 10.0 seconds in a controlled ARM64 test.
          </p>
          <div className="lanes" aria-hidden="true">
            <div className="lane">
              <div className="lane-top">
                <b>My rewrite</b>
                <motion.span>{fastNote}</motion.span>
              </div>
              <div className="track">
                <motion.div className="fill fast" style={{ scaleX: fast }} />
              </div>
            </div>
            <div className="lane">
              <div className="lane-top">
                <b>Before</b>
                <motion.span>{slowNote}</motion.span>
              </div>
              <div className="track">
                <motion.div className="fill slow" style={{ scaleX: slow }} />
              </div>
            </div>
          </div>
          <motion.p className="race-after" style={still ? undefined : { opacity: after, y: afterY }}>
            Then I gave it 10,000 events. Processing a month went from 1,211.71 ms to <b>43.64 ms</b>.
          </motion.p>
          <p className="race-fine">Measured in controlled ARM64 tests, not live usage.</p>
        </div>
      </div>
    </section>
  )
}
