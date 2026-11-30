import { m, useReducedMotion, useScroll, useSpring } from 'framer-motion'

/** Linha champagne fina no topo que acompanha a rolagem da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const reduce = useReducedMotion()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-champagne"
      style={{ scaleX: reduce ? scrollYProgress : scaleX }}
    />
  )
}
