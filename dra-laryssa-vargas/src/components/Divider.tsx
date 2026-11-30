import { m, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const ease = [0.65, 0, 0.35, 1] as const

/** Linha fina champagne com estrela de quatro pontas. Desenha-se do centro para fora ao entrar na tela. */
export function Divider({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const anim = (origem: 'left' | 'right') =>
    reduce
      ? {}
      : {
          initial: { scaleX: 0 },
          whileInView: { scaleX: 1 },
          viewport: { once: true, margin: '0px 0px -40px 0px' },
          transition: { duration: 0.9, delay: 0.25, ease },
          style: { originX: origem === 'left' ? 1 : 0 },
        }
  return (
    <div aria-hidden="true" className={cn('flex items-center gap-4 text-champagne', className)}>
      <m.span className="h-px flex-1 bg-current opacity-70" {...anim('left')} />
      <m.span
        className="block"
        initial={reduce ? undefined : { scale: 0, rotate: -180, opacity: 0 }}
        whileInView={reduce ? undefined : { scale: 1, rotate: 0, opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -40px 0px' }}
        transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <Star className="size-3.5" />
      </m.span>
      <m.span className="h-px flex-1 bg-current opacity-70" {...anim('right')} />
    </div>
  )
}

export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0c.6 6.4 5 11 12 12-7 1-11.4 5.6-12 12-.6-6.4-5-11-12-12C7 11 11.4 6.4 12 0Z" />
    </svg>
  )
}
