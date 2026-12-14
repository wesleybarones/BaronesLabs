import { animate, useInView } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/hooks'

/**
 * Counts from `from` to `value` when it enters the viewport.
 * The final value is the text in the DOM from the first render: robots and
 * search/AI crawlers that never scroll read the real number (e.g. "1.397"),
 * never the animation's starting "0". It only drops to `from` once the
 * element is about to come into view, so the count-up still plays for people.
 */
export default function Counter({ value, from = 0, duration = 1.4, format = (n) => Math.round(n), once = true, className }) {
  const ref = useRef(null)
  const near = useInView(ref, { once, margin: '0px 0px 240px 0px' })
  const inView = useInView(ref, { once, amount: 0.6 })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce || !near) {
      el.textContent = format(value)
      return
    }
    if (!inView) {
      el.textContent = format(from)
      return
    }
    const c = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    })
    return () => c.stop()
  }, [near, inView, value, from, duration, reduce]) // eslint-disable-line
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}
