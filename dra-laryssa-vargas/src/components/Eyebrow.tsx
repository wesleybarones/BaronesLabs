import { cn } from '@/lib/utils'

/** Rótulo de seção com traço champagne à esquerda. */
export function Eyebrow({ children, className }: { children: string; className?: string }) {
  return (
    <p className={cn('label flex items-center gap-3', className)}>
      <span aria-hidden="true" className="h-px w-8 bg-champagne" />
      {children}
    </p>
  )
}
