import { m as motion } from 'framer-motion'
import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'li'
}

/**
 * Fade-up sutil ao entrar na tela. Com "reduzir movimento", o MotionConfig
 * do App anula o deslocamento e resta apenas o fade.
 */
export function Reveal({ children, className, delay = 0, as = 'div' }: Props) {
  const Comp = as === 'li' ? motion.li : motion.div
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </Comp>
  )
}
