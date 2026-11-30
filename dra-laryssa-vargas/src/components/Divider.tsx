import { cn } from '@/lib/utils'

/** Linha fina champagne com estrela de quatro pontas, como no guia da marca. */
export function Divider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center gap-4 text-champagne', className)}>
      <span className="h-px flex-1 bg-current opacity-70" />
      <Star className="size-3.5" />
      <span className="h-px flex-1 bg-current opacity-70" />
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
