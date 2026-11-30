import type { ReactNode } from 'react'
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
}

/** Molduras da marca: arco, círculo, oval e retângulo com contorno deslocado. */
export function PhotoFrame({ shape, children, className, outline }: Props) {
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
      <div className={cn('relative size-full overflow-hidden bg-areia', shapeClass[shape])}>{children}</div>
    </div>
  )
}
