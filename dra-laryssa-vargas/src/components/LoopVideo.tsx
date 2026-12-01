import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

type Props = { src: string; poster: string; label: string; className?: string }

/**
 * Vídeo curto em loop, mudo, que só toca enquanto está visível na tela.
 * Com "reduzir movimento", mostra apenas a capa.
 */
export function LoopVideo({ src, poster, label, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.2 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduce])

  if (reduce) return <img src={poster} alt={label} loading="lazy" className={cn('size-full object-cover', className)} />

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      className={cn('size-full object-cover', className)}
    />
  )
}
