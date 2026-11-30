import { useRef } from 'react'
import { m, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Eyebrow } from '@/components/Eyebrow'
import { StarField } from '@/components/StarField'
import { PhotoFrame } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { Star } from '@/components/Divider'
import { fotos } from '@/data/site'

const diferenciais = [
  {
    titulo: 'Avaliação individual',
    texto: 'Cada rosto é único. O plano nasce de uma análise feita só para você, sem protocolos prontos.',
  },
  {
    titulo: 'Naturalidade',
    texto: 'O objetivo é realçar os seus traços, sem exageros e sem mudar quem você é.',
  },
  {
    titulo: 'Técnica e segurança',
    texto: 'Formação em Odontologia, conhecimento da anatomia facial e protocolos cuidadosos em cada etapa.',
  },
  {
    titulo: 'Atendimento acolhedor',
    texto: 'Tempo para conversar, tirar dúvidas e decidir com tranquilidade, no seu ritmo.',
  },
]

export function Differentials() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  // o fundo areia se espalha a partir do centro conforme a seção entra na tela
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.1'] })
  const raio = useTransform(scrollYProgress, [0, 1], reduce ? [160, 160] : [0, 160])
  const mascara = useMotionTemplate`circle(${raio}% at 50% 0%)`
  // anel dourado fino que acompanha a borda do círculo e some ao final
  const raioAnel = useTransform(raio, (r) => r + 0.3)
  const mascaraAnel = useMotionTemplate`circle(${raioAnel}% at 50% 0%)`
  const opacidadeAnel = useTransform(scrollYProgress, [0, 0.05, 0.75, 1], reduce ? [0, 0, 0, 0] : [0, 0.7, 0.5, 0])

  return (
    <section ref={ref} aria-labelledby="dif-title" className="section relative isolate overflow-hidden">
      <m.div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-champagne"
        style={{ clipPath: mascaraAnel, WebkitClipPath: mascaraAnel, opacity: opacidadeAnel }}
      />
      <m.div aria-hidden="true" className="absolute inset-0 -z-20 bg-areia" style={{ clipPath: mascara, WebkitClipPath: mascara }} />
      <StarField tom="claro" />
      {/* anel decorativo de fundo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 top-24 size-[560px] rounded-full border border-champagne/30" />
        <div className="absolute -left-48 top-16 size-[620px] rounded-full border border-champagne/15" />
      </div>

      <div className="container-site relative grid grid-cols-1 items-center gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        {/* Foto + citação */}
        <Reveal className="relative mx-auto w-full max-w-[320px] pb-14 sm:max-w-[380px] lg:max-w-[420px]">
          <PhotoFrame shape="arch" className="aspect-[3/4]" parallax>
            <SafeImage
              src={fotos.diferenciais.src}
              alt={fotos.diferenciais.alt}
              width={900}
              height={1200}
              className="object-[55%_35%]"
            />
          </PhotoFrame>
          <figure className="absolute -right-2 bottom-0 z-10 max-w-[250px] rounded-sm bg-petroleo p-6 text-offwhite shadow-[0_24px_50px_-24px_rgba(31,59,67,0.7)] sm:-right-10 sm:max-w-[280px]">
            <svg aria-hidden="true" viewBox="0 0 32 24" className="mb-3 h-5 w-7 text-champagne" fill="currentColor">
              <path d="M0 24V14C0 6.3 4.2 1.6 12.4 0l1.4 3.4C9.4 4.8 7.2 7.6 7 12h6v12H0Zm18 0V14c0-7.7 4.2-12.4 12.4-14l1.4 3.4c-4.4 1.4-6.6 4.2-6.8 8.6h6v12H18Z" />
            </svg>
            <blockquote className="font-serif text-[21px] italic leading-snug">
              Eu planejo cada aplicação pensando no seu rosto.
            </blockquote>
            <figcaption className="mt-3 text-[12px] uppercase tracking-[0.18em] text-champagne-claro">
              Dra. Laryssa Vargas
            </figcaption>
          </figure>
        </Reveal>

        {/* Texto + lista numerada */}
        <div>
          <Reveal>
            <Eyebrow>Diferenciais</Eyebrow>
            <h2 id="dif-title" className="h2 mt-5 max-w-xl">
              O cuidado que você <em>sente</em> desde a primeira conversa
            </h2>
          </Reveal>

          <ol className="mt-10 border-t border-taupe/50">
            {diferenciais.map((d, i) => (
              <Reveal
                as="li"
                key={d.titulo}
                delay={i * 0.07}
                className="group grid grid-cols-[56px_1fr] gap-x-4 border-b border-taupe/50 py-6 sm:grid-cols-[80px_1fr] sm:gap-x-6"
              >
                <span
                  aria-hidden="true"
                  className="font-serif text-[40px] leading-none text-champagne transition-colors duration-300 group-hover:text-petroleo sm:text-[52px]"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="flex items-center gap-3 text-[24px] font-semibold text-tinta sm:text-[26px]">
                    {d.titulo}
                    <Star className="size-3 text-champagne opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-1.5 max-w-md text-[15.5px] text-apoio">{d.texto}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
