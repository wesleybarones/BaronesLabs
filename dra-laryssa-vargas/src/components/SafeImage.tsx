import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { logos } from '@/data/site'

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  alt: string
  /** chamado quando o arquivo não carrega (ex.: esconder item da galeria) */
  onMissing?: () => void
  priority?: boolean
}

/**
 * Imagem com object-fit: cover e fallback neutro quando o arquivo não existe.
 * O placeholder ocupa exatamente o mesmo espaço, então o layout não quebra.
 */
export function SafeImage({ className, alt, onMissing, priority = false, src, ...props }: Props) {
  const [failed, setFailed] = useState(false)
  // Carregamento sob demanda: a foto só é pedida quando está perto da tela
  // (mais econômico que o "lazy" do navegador em conexões lentas).
  const [perto, setPerto] = useState(priority)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (perto || !ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: '500px 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [perto])

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'grid size-full place-items-center bg-gradient-to-br from-areia to-[#ddd5ca]',
          className,
        )}
      >
        <img src={logos.monoClaro} alt="" aria-hidden="true" className="w-1/4 max-w-24 opacity-25" />
      </div>
    )
  }

  return (
    <img
      {...props}
      ref={ref}
      src={perto ? src : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      onError={() => {
        setFailed(true)
        onMissing?.()
      }}
      className={cn('size-full object-cover', className)}
    />
  )
}
