import { useEffect, useRef, useState } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'

type Props = {
  src: string
  /** vídeo do topo da página: começa a baixar logo após o carregamento */
  prioritario?: boolean
  poster: string
  label: string
  className?: string
}

/**
 * Vídeo controlado pela rolagem: avança ao descer a página e volta ao subir.
 * O progresso vai de quando o vídeo aparece embaixo da tela até sair pelo topo.
 * Com "reduzir movimento", mostra só a capa.
 */
export function ScrollVideo({ src, poster, label, className, prioritario = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useMovimentoReduzido()
  // capa: o vídeo do topo já vem com ela; os demais só quando chegam perto da tela
  const [perto, setPerto] = useState(prioritario)

  useEffect(() => {
    if (perto || !ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: '1000px 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [perto])

  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    let raf = 0
    let alvo = 0
    let atual = 0
    let duracao = 0
    let pronto = false

    const progresso = () => {
      const r = v.getBoundingClientRect()
      const h = window.innerHeight
      const y = window.scrollY
      const topo = r.top + y
      // começa quando o topo do vídeo chega a 70% da altura da tela (já bem à vista)
      // e termina quando a base do vídeo sobe até a metade da tela: o vídeo ainda está
      // inteiro na tela e a seção ainda não passou
      const inicio = Math.max(0, topo - h * 0.7)
      const fim = Math.max(inicio + 380, topo + r.height - h * 0.5)
      return Math.min(1, Math.max(0, (y - inicio) / Math.max(1, fim - inicio)))
    }

    const quadro = () => {
      raf = 0
      if (!pronto) return
      alvo = progresso() * (duracao - 0.05)
      // suaviza o movimento para não "pular" entre quadros
      atual += (alvo - atual) * 0.22
      if (Math.abs(alvo - atual) < 0.01) atual = alvo
      if (Math.abs(v.currentTime - atual) > 0.02) v.currentTime = atual
      if (Math.abs(alvo - atual) > 0.005) raf = requestAnimationFrame(quadro)
    }
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(quadro)
    }

    const iniciar = () => {
      duracao = v.duration || 0
      if (!duracao) return
      pronto = true
      atual = progresso() * (duracao - 0.05)
      v.currentTime = atual
    }

    // iOS só libera o vídeo para busca depois de carregado; um play/pause mudo garante isso
    const destravar = () => {
      if (!v.getAttribute('src')) return
      v.play()
        .then(() => v.pause())
        .catch(() => {})
    }

    // Carregamento sob demanda: só a capa vem com a página; o vídeo é baixado
    // depois (o do topo, assim que a página termina de carregar; os outros,
    // quando estão chegando perto da tela). Assim ele não atrasa o site.
    let io: IntersectionObserver | undefined
    let tempo = 0
    const carregar = () => {
      if (v.getAttribute('src')) return
      v.src = src
      v.load()
      destravar()
    }
    if (prioritario) {
      const aoCarregar = () => {
        tempo = window.setTimeout(carregar, 1500)
      }
      if (document.readyState === 'complete') aoCarregar()
      else window.addEventListener('load', aoCarregar, { once: true })
    } else {
      io = new IntersectionObserver(([e]) => e.isIntersecting && carregar(), { rootMargin: '800px 0px' })
      io.observe(v)
    }

    v.pause()
    if (v.readyState >= 1) iniciar()
    v.addEventListener('loadedmetadata', iniciar)
    window.addEventListener('scroll', agendar, { passive: true })
    window.addEventListener('resize', agendar)
    window.addEventListener('touchstart', destravar, { once: true, passive: true })

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      window.clearTimeout(tempo)
      v.removeEventListener('loadedmetadata', iniciar)
      window.removeEventListener('scroll', agendar)
      window.removeEventListener('resize', agendar)
      window.removeEventListener('touchstart', destravar)
    }
  }, [reduce, src, prioritario])

  return (
    <video
      ref={ref}
      poster={perto ? poster : undefined}
      aria-label={label}
      width={640}
      height={800}
      muted
      playsInline
      preload="none"
      disablePictureInPicture
      className={className}
    />
  )
}
