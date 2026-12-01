import { useRef, type ReactNode } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'
import { m, useScroll, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

export type FrameShape = 'arch' | 'circle' | 'oval' | 'offset'

const shapeClass: Record<FrameShape, string> = {
  arch: 'rounded-t-full',
  circle: 'rounded-full aspect-square',
  oval: 'rounded-[50%]',
  offset: 'rounded-sm',
}

type Props = {
  shape: FrameShape
  children: ReactNode
  className?: string
  /** contorno champagne de 1 px deslocado 10 px (padrão em arco e retângulo) */
  outline?: boolean
  /** a foto se move mais devagar que a moldura ao rolar (profundidade) */
  parallax?: boolean
}

function Parallax({ children, parado }: { children: ReactNode; parado: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], parado ? ['0%', '0%'] : ['-7%', '7%'])
  return (
    <div ref={ref} className="size-full">
      <m.div className="size-full" style={{ y, scale: 1.16 }}>
        {children}
      </m.div>
    </div>
  )
}

/** Molduras da marca: arco, círculo, oval e retângulo com contorno deslocado. */
export function PhotoFrame({ shape, children, className, outline, parallax }: Props) {
  const reduce = useMovimentoReduzido()
  const showOutline = outline ?? (shape === 'offset' || shape === 'arch')
  return (
    <div className={cn('relative', showOutline && 'mb-2.5 mr-2.5', className)}>
      {showOutline && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 border border-champagne',
            shapeClass[shape],
          )}
        />
      )}
      <div className={cn('relative size-full overflow-hidden bg-areia', shapeClass[shape])}>
        {parallax ? <Parallax parado={reduce}>{children}</Parallax> : children}
      </div>
    </div>
  )
}
