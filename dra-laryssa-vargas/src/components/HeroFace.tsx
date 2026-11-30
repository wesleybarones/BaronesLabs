import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { Controle } from '@/three/particleFace'

function temWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Rosto de partículas douradas no fundo do hero.
 * O three.js só é baixado depois que a página já está na tela.
 * `ativo`: começa a formar o rosto (depois da abertura).
 */
export function HeroFace({ ativo }: { ativo: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ctrl = useRef<Controle | null>(null)
  const ativoRef = useRef(ativo)
  const reduce = useReducedMotion()

  const visivelRef = useRef(false)
  const tentarFormar = () => {
    if (ativoRef.current && visivelRef.current) ctrl.current?.formar()
  }

  useEffect(() => {
    ativoRef.current = ativo
    tentarFormar()
  }, [ativo])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !temWebGL()) return
    let vivo = true
    let io: IntersectionObserver | undefined
    let aoRolar: (() => void) | undefined

    const celular = window.matchMedia('(max-width: 1023px)').matches
    import('@/three/particleFace').then(({ criarRosto }) => {
      if (!vivo) return
      const c = criarRosto(canvas, {
        quantidade: celular ? 8000 : 15000,
        estatico: !!reduce,
        deslocamentoX: celular ? 0.14 : 0.1,
        deslocamentoY: 0.28,
        escala: celular ? 1.28 : 1.05,
      })
      ctrl.current = c
      tentarFormar()
      canvas.style.opacity = '1'

      // o rosto se desfaz conforme ele próprio sai pelo topo da tela
      aoRolar = () => {
        const r = canvas.getBoundingClientRect()
        const topoUtil = 72 // altura do cabeçalho fixo
        const v = Math.min(1, Math.max(0, (topoUtil - r.top) / (r.height * 0.8)))
        c.dispersar(v)
      }
      aoRolar()
      window.addEventListener('scroll', aoRolar, { passive: true })
      io = new IntersectionObserver(
        ([e]) => {
          visivelRef.current = e.isIntersecting && e.intersectionRatio > 0.35
          c.pausar(!e.isIntersecting)
          tentarFormar()
        },
        { threshold: [0, 0.35, 0.6] },
      )
      io.observe(canvas)
    })

    return () => {
      vivo = false
      io?.disconnect()
      if (aoRolar) window.removeEventListener('scroll', aoRolar)
      ctrl.current?.destruir()
      ctrl.current = null
    }
  }, [reduce])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700"
    />
  )
}
