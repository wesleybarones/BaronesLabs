import { useRef } from 'react'
import { useMovimentoReduzido } from '@/lib/movimento'
import { ScrollVideo } from '@/components/ScrollVideo'
import { m, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Eyebrow } from '@/components/Eyebrow'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { PhotoFrame } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { fotos } from '@/data/site'

const passos = [
  {
    titulo: 'Conversa e avaliação',
    texto: 'Um momento para ouvir o que você deseja, entender sua história e analisar o seu rosto com atenção.',
  },
  {
    titulo: 'Planejamento personalizado',
    texto: 'Definimos juntos o que faz sentido para você, com explicações claras sobre cada etapa.',
  },
  {
    titulo: 'Procedimento',
    texto: 'Realizado com técnica, materiais adequados e todo o cuidado com o seu conforto e a sua segurança.',
  },
  {
    titulo: 'Acompanhamento',
    texto: 'Orientações para os dias seguintes e retorno para acompanhar a sua evolução de perto.',
  },
]

/** Número do passo: acende (fundo dourado) quando a linha chega nele. */
function Numero({ n, progresso, limiar }: { n: number; progresso: MotionValue<number>; limiar: number }) {
  const aceso = useTransform(progresso, [limiar - 0.06, limiar], [0, 1])
  const escala = useTransform(progresso, [limiar - 0.06, limiar, limiar + 0.06], [1, 1.12, 1])
  return (
    <m.span
      style={{ scale: escala }}
      className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-champagne bg-petroleo font-sans text-[17px] font-medium leading-none text-champagne [font-variant-numeric:lining-nums_tabular-nums]"
    >
      {n}
      <m.span
        aria-hidden="true"
        style={{ opacity: aceso }}
        className="absolute inset-0 grid place-items-center rounded-full bg-champagne text-petroleo-escuro shadow-[0_0_24px_rgba(203,166,106,0.55)]"
      >
        {n}
      </m.span>
    </m.span>
  )
}

/** Linha do tempo: a linha se preenche de dourado conforme a rolagem. */
function Timeline() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useMovimentoReduzido()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.55'] })
  const progresso = useTransform(scrollYProgress, (v) => (reduce ? 1 : v))
  const total = passos.length - 1

  return (
    <ol ref={ref} className="relative mt-12 space-y-10">
      <span aria-hidden="true" className="absolute bottom-6 left-[21px] top-6 w-px bg-champagne/25" />
      <m.span
        aria-hidden="true"
        style={{ scaleY: progresso }}
        className="absolute bottom-6 left-[21px] top-6 w-px origin-top bg-champagne shadow-[0_0_8px_rgba(203,166,106,0.8)]"
      />
      {passos.map((p, i) => (
        <Reveal as="li" key={p.titulo} delay={i * 0.06} className="relative flex gap-5">
          <Numero n={i + 1} progresso={progresso} limiar={0.06 + (i / total) * 0.9} />
          <div className="pt-1.5">
            <h3 className="text-[24px] font-semibold text-offwhite">{p.titulo}</h3>
            <p className="mt-2 max-w-md text-[15.5px] text-nevoa">{p.texto}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  )
}

export function Process() {
  return (
    <ArchSection id="atendimento" aria-labelledby="atend-title" className="section on-dark relative isolate bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      <div className="container-site grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow>Como é o atendimento</Eyebrow>
            <h2 id="atend-title" className="h2 mt-5">
              Um passo de cada vez, <em>sem pressa</em>
            </h2>
          </Reveal>

          <Timeline />
        </div>

        <Reveal className="mx-auto w-full max-w-[300px] pb-16 sm:max-w-[360px] lg:max-w-[400px]">
          <div className="relative">
            <PhotoFrame shape="arch" className="aspect-[3/4]" parallax>
              <SafeImage
                src={fotos.marcacao.src}
                alt={fotos.marcacao.alt}
                width={900}
                height={1200}
                className="object-[50%_30%]"
              />
            </PhotoFrame>
            <div className="absolute -bottom-16 -left-6 size-36 rounded-full border-4 border-petroleo sm:-left-12 sm:size-44">
              <PhotoFrame shape="circle" className="size-full">
                <ScrollVideo
                  src="/videos/atendimento-circulo.mp4"
                  poster="/videos/atendimento-circulo-capa.webp"
                  label="Vídeo da Dra. Laryssa aplicando um procedimento com cuidado"
                  className="size-full object-cover"
                />
              </PhotoFrame>
            </div>
          </div>
        </Reveal>
      </div>
    </ArchSection>
  )
}
