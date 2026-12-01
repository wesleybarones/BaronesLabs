import { useEffect } from 'react'
import { animate, m, useMotionTemplate, useMotionValue, useTransform } from 'framer-motion'
import { site } from '@/data/site'

const DURACAO = 4 // segundos
const CHAVE = 'intro-vista'
const ease = [0.65, 0, 0.35, 1] as const

/**
 * Abertura de 4 s: o anel dourado se desenha a partir do dente, o monograma LV
 * surge com um véu, o nome entra, o logo completo fica em tela por cerca de 1 s
 * e então a tela se dissolve revelando o site.
 * Clique, toque ou qualquer tecla pulam a animação.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const angulo = useMotionValue(0)
  const borda = useTransform(angulo, (a) => a + 10)
  const mascaraAnel = useMotionTemplate`conic-gradient(from 0deg at 50% 53%, #000 ${angulo}deg, transparent ${borda}deg)`

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAVE, '1')
    } catch {
      /* sem armazenamento: segue normalmente */
    }
    const html = document.documentElement
    html.style.overflow = 'hidden'
    const desenho = animate(angulo, 360, { duration: 1.25, ease, delay: 0.15 })
    const fim = window.setTimeout(onDone, DURACAO * 1000)
    const pular = () => onDone()
    window.addEventListener('keydown', pular)
    return () => {
      desenho.stop()
      window.clearTimeout(fim)
      window.removeEventListener('keydown', pular)
      html.style.overflow = ''
    }
  }, [angulo, onDone])

  return (
    <m.div
      aria-hidden="true"
      onClick={onDone}
      className="fixed inset-0 z-[60] grid cursor-pointer place-items-center bg-offwhite"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: DURACAO, times: [0, 0.86, 1], ease: 'easeInOut' }}
    >
      <m.div
        className="flex flex-col items-center"
        animate={{ scale: [0.96, 1, 1, 1.03] }}
        transition={{ duration: DURACAO, times: [0, 0.4, 0.86, 1], ease: 'easeOut' }}
      >
        <div className="relative w-[136px] sm:w-[168px]" style={{ aspectRatio: '400 / 390' }}>
          {/* Anel, estrelas e dente: desenhados em círculo a partir do topo */}
          <m.img
            src="/intro/anel.png"
            alt=""
            width={400}
            height={390}
            className="absolute inset-0 size-full"
            style={{ maskImage: mascaraAnel, WebkitMaskImage: mascaraAnel }}
          />
          {/* Monograma LV: surge com um véu da esquerda para a direita */}
          <m.img
            src="/intro/letras.png"
            alt=""
            width={400}
            height={390}
            className="absolute inset-0 size-full"
            initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0, filter: 'blur(6px)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.75, duration: 0.85, ease }}
          />
          {/* Brilho suave que passa pelo monograma */}
          <m.span
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(203,166,106,0.28),transparent_62%)]"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.15, 1.3] }}
            transition={{ delay: 1.2, duration: 1.1, ease: 'easeOut' }}
          />
        </div>

        {/* textos da abertura desenhados em SVG (ilustração decorativa) */}
        <m.svg
          viewBox="0 0 360 28"
          className="mt-6 h-[24px] w-[310px] overflow-visible sm:h-[28px] sm:w-[360px]"
          initial={{ opacity: 0, y: 10, scaleX: 1.25 }}
          animate={{ opacity: 1, y: 0, scaleX: 1 }}
          transition={{ delay: 1.4, duration: 0.8, ease: 'easeOut' }}
        >
          <text
            x="180"
            y="21"
            textAnchor="middle"
            fill="#315963"
            style={{ font: '600 20px var(--font-serif)', letterSpacing: '0.14em', textTransform: 'uppercase' }}
          >
            {site.nome}
          </text>
        </m.svg>
        <div className="mt-2 flex items-center gap-2 text-champagne">
          <m.span
            className="h-px w-14 origin-right bg-current"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1.65, duration: 0.5, ease }}
          />
          <m.svg
            viewBox="0 0 24 24"
            className="size-2.5"
            fill="currentColor"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 1.75, duration: 0.45, ease: 'backOut' }}
          >
            <path d="M12 0c.6 6.4 5 11 12 12-7 1-11.4 5.6-12 12-.6-6.4-5-11-12-12C7 11 11.4 6.4 12 0Z" />
          </m.svg>
          <m.span
            className="h-px w-14 origin-left bg-current"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1.65, duration: 0.5, ease }}
          />
        </div>
        <m.svg
          viewBox="0 0 320 22"
          className="mt-2 h-[20px] w-[290px] overflow-visible sm:h-[22px] sm:w-[320px]"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.85, duration: 0.6, ease: 'easeOut' }}
        >
          <text x="160" y="16" textAnchor="middle" fill="#6b5226" style={{ font: 'italic 500 15px var(--font-serif)' }}>
            cirurgiã-dentista · harmonização facial
          </text>
        </m.svg>
      </m.div>
    </m.div>
  )
}
