import { useState } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'
import { AnimatePresence, m, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { logos } from '@/data/site'

/**
 * Medalhão no canto: o anel dourado do logo se desenha conforme a página avança.
 * Ao chegar ao fim, o LV aparece dentro e o medalhão vira "voltar ao topo".
 */
export function RingMedallion() {
  const reduce = useMovimentoReduzido()
  const { scrollYProgress } = useScroll()
  const suave = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  const desenho = useTransform(reduce ? scrollYProgress : suave, [0.02, 0.9], [0, 1], { clamp: true })
  const [completo, setCompleto] = useState(false)
  const [visivel, setVisivel] = useState(false)

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setVisivel(v > 0.04)
    setCompleto(v >= 0.9)
  })

  return (
    <AnimatePresence>
      {visivel && (
        <m.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
          aria-label="Voltar ao topo"
          className="fixed bottom-5 left-5 z-30 grid size-14 place-items-center rounded-full bg-offwhite/85 shadow-[0_10px_30px_-10px_rgba(31,59,67,0.45)] backdrop-blur-md lg:bottom-8 lg:left-8 lg:size-16"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.3 }}
        >
          <svg viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#CBA66A" strokeOpacity="0.22" strokeWidth="1.5" />
            <m.circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="#CBA66A"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ pathLength: desenho }}
            />
          </svg>
          <AnimatePresence mode="wait" initial={false}>
            {completo ? (
              <m.img
                key="lv"
                src={logos.monoClaro}
                alt=""
                className="w-[62%]"
                initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
              />
            ) : (
              <m.svg
                key="seta"
                viewBox="0 0 24 24"
                className="size-5 text-petroleo"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </m.svg>
            )}
          </AnimatePresence>
        </m.button>
      )}
    </AnimatePresence>
  )
}
