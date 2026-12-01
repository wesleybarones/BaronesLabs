import { useRef, type ComponentProps } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'
import { m, useMotionTemplate, useScroll, useTransform } from 'framer-motion'

/**
 * Seção que "se abre em arco" ao entrar na tela: começa estreita, com o topo
 * arredondado como a moldura da marca, e se expande até a largura total.
 * Ao sair pelo topo, fecha de leve com os cantos de baixo arredondados.
 */
export function ArchSection({
  children,
  style,
  fundo,
  ...props
}: ComponentProps<'section'> & { fundo?: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useMovimentoReduzido()

  const { scrollYProgress: entrada } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const { scrollYProgress: saida } = useScroll({ target: ref, offset: ['end 0.6', 'end start'] })

  const lado = useTransform(() => Math.max(6 * (1 - entrada.get()), 4 * saida.get()))
  const raioTopo = useTransform(entrada, [0, 1], [360, 0])
  const raioBase = useTransform(saida, [0, 1], [0, 240])
  const clip = useMotionTemplate`inset(0% ${lado}% 0% ${lado}% round ${raioTopo}px ${raioTopo}px ${raioBase}px ${raioBase}px)`

  const secao = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <m.section ref={ref} style={reduce ? style : { ...(style as any), clipPath: clip, WebkitClipPath: clip }} {...(props as any)}>
      {children}
    </m.section>
  )
  // `fundo`: cor que aparece nos cantos do arco (a das seções vizinhas)
  return fundo ? <div className={fundo}>{secao}</div> : secao
}
