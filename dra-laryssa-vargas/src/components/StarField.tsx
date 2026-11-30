import { useEffect, useRef } from 'react'

type Props = {
  /** 'claro' para fundos off-white/areia, 'escuro' para petróleo */
  tom?: 'claro' | 'escuro'
  /** área (px²) por partícula: menor = mais estrelas */
  densidade?: number
}

type Estrela = {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  rot: number
  vrot: number
  fase: number
  vfase: number
  alfa: number
}

const CHAMPAGNE = '203, 166, 106'

/** Estrela de quatro pontas do logo, centrada em (0,0) com raio r. */
function desenharEstrela(ctx: CanvasRenderingContext2D, r: number) {
  const k = r * 0.16 // cintura da estrela
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(k, -k, r, 0)
  ctx.quadraticCurveTo(k, k, 0, r)
  ctx.quadraticCurveTo(-k, k, -r, 0)
  ctx.quadraticCurveTo(-k, -k, 0, -r)
  ctx.closePath()
  ctx.fill()
}

/**
 * Partículas de fundo: estrelinhas do logo subindo devagar, girando e piscando.
 * Fica atrás do conteúdo da seção (o pai precisa de `relative isolate`).
 * Só anima enquanto a seção está visível; com reduzir movimento, desenha estático.
 */
export function StarField({ tom = 'claro', densidade = 11000 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const alfaMax = tom === 'escuro' ? 0.45 : 0.5
    let estrelas: Estrela[] = []
    let w = 0
    let h = 0
    let raf = 0
    let visivel = false
    let ultimo = 0

    const nova = (y?: number): Estrela => {
      const r = 1.2 + Math.random() * 2.3
      return {
        x: Math.random() * w,
        y: y ?? Math.random() * h,
        r,
        vx: (Math.random() - 0.5) * 6,
        vy: -(4 + Math.random() * 10) * (r / 2.5), // estrelas maiores sobem um pouco mais rápido
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.5,
        fase: Math.random() * Math.PI * 2,
        vfase: 0.6 + Math.random() * 1.2,
        alfa: 0.15 + Math.random() * (alfaMax - 0.15),
      }
    }

    const redimensionar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const alvo = Math.max(6, Math.min(110, Math.round((w * h) / densidade)))
      while (estrelas.length < alvo) estrelas.push(nova())
      estrelas.length = alvo
      desenhar(0)
    }

    const desenhar = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = `rgb(${CHAMPAGNE})`
      for (const e of estrelas) {
        if (dt > 0) {
          e.x += (e.vx + Math.sin(e.fase) * 4) * dt
          e.y += e.vy * dt
          e.rot += e.vrot * dt
          e.fase += e.vfase * dt
          if (e.y < -10) Object.assign(e, nova(h + 10))
          if (e.x < -10) e.x = w + 10
          if (e.x > w + 10) e.x = -10
        }
        const brilho = 0.55 + 0.45 * Math.sin(e.fase * 1.3)
        ctx.globalAlpha = e.alfa * brilho
        ctx.save()
        ctx.translate(e.x, e.y)
        ctx.rotate(e.rot)
        desenharEstrela(ctx, e.r)
        ctx.restore()
      }
      ctx.globalAlpha = 1
    }

    const loop = (t: number) => {
      const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0
      ultimo = t
      desenhar(dt)
      raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(redimensionar)
    ro.observe(canvas)
    redimensionar()

    if (reduzir) return () => ro.disconnect()

    const io = new IntersectionObserver(
      ([entrada]) => {
        visivel = entrada.isIntersecting
        cancelAnimationFrame(raf)
        ultimo = 0
        if (visivel) raf = requestAnimationFrame(loop)
      },
      { rootMargin: '100px' },
    )
    io.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [tom, densidade])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
}
