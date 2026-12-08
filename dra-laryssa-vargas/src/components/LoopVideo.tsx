import { useEffect, useRef, useState } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'
import { cn } from '@/lib/utils'

type Props = {
  src: string
  poster: string
  label: string
  className?: string
  /** vídeo do topo da página: a capa já vem na primeira pintura */
  prioritario?: boolean
  /** toca uma vez só (a cada carregamento da página) e para no último quadro */
  umaVez?: boolean
  /** imagem mostrada com "reduzir movimento" (padrão: a capa) */
  posterParado?: string
}

/**
 * Vídeo curto em loop, mudo. Só é baixado quando chega perto da tela
 * e só toca enquanto está visível. Com "reduzir movimento", mostra a capa.
 */
export function LoopVideo({ src, poster, label, className, prioritario = false, umaVez = false, posterParado }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useMovimentoReduzido()
  const [perto, setPerto] = useState(prioritario)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const ioPerto = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: '800px 0px' })
    ioPerto.observe(v)
    const ioTela = new IntersectionObserver(
      ([e]) => {
        if (reduce) return v.pause()
        if (umaVez && v.ended) return
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: umaVez ? 0.5 : 0.2 },
    )
    ioTela.observe(v)
    return () => {
      ioPerto.disconnect()
      ioTela.disconnect()
    }
  }, [reduce, umaVez])

  return (
    <video
      ref={ref}
      src={perto && !reduce ? src : undefined}
      poster={perto ? (reduce && posterParado ? posterParado : poster) : undefined}
      aria-label={label}
      muted
      loop={!umaVez}
      playsInline
      preload="none"
      disablePictureInPicture
      className={cn('size-full object-cover', className)}
    />
  )
}
