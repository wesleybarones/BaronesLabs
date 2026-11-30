import { ArrowDown } from 'lucide-react'
import { StarField } from '@/components/StarField'
import { m, useReducedMotion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Star } from '@/components/Divider'
import { logos, site } from '@/data/site'

const ease = [0.22, 0.61, 0.36, 1] as const

/** Estrelinhas de quatro pontas espalhadas pelo fundo, piscando devagar. */
const estrelas = [
  { top: '14%', left: '8%', size: 5, delay: 0.2 },
  { top: '72%', left: '4%', size: 4, delay: 1.1 },
  { top: '22%', left: '46%', size: 4, delay: 0.6 },
  { top: '86%', left: '40%', size: 5, delay: 1.6 },
  { top: '10%', left: '88%', size: 4, delay: 0.9 },
  { top: '58%', left: '94%', size: 3, delay: 2.0 },
]

/** Selo circular com texto girando em volta do monograma. */
function SeloGiratorio({ animar }: { animar: boolean }) {
  const texto = 'AVALIAÇÃO INDIVIDUAL · NATURALIDADE · SEGURANÇA · '
  return (
    <div className="relative grid size-[112px] place-items-center rounded-full bg-offwhite shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] sm:size-[128px]">
      <m.svg
        viewBox="0 0 120 120"
        className="absolute inset-0 size-full"
        aria-hidden="true"
        animate={animar ? { rotate: 360 } : undefined}
        transition={{ duration: 28, ease: 'linear', repeat: Infinity }}
      >
        <defs>
          <path id="selo-circulo" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text className="fill-dourado font-sans text-[8.2px] font-medium">
          <textPath href="#selo-circulo" textLength="287" lengthAdjust="spacingAndGlyphs">
            {texto}
          </textPath>
        </text>
      </m.svg>
      <img src={logos.monoClaro} alt="" aria-hidden="true" width={240} height={234} className="w-[46%]" />
    </div>
  )
}

export function Hero({ ready = true }: { ready?: boolean }) {
  const reduce = useReducedMotion()
  const animar = ready && !reduce

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 },
          transition: { duration: 0.7, delay, ease },
        }

  const desenhar = (delay: number, duration = 1.8) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: ready ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
          transition: { pathLength: { duration, delay, ease }, opacity: { duration: 0.3, delay } },
        }

  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      className="on-dark relative isolate overflow-hidden bg-petroleo-escuro text-offwhite"
    >
      {/* Fundo: luz suave + anéis finos que ecoam o logo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_20%,#3d6f7a_0%,#315963_38%,#22434b_100%)]" />
        <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full text-champagne"
          fill="none"
          stroke="currentColor"
        >
          <m.circle cx="760" cy="430" r="420" strokeWidth="1" strokeOpacity="0.28" {...desenhar(0.1, 2.2)} />
          <m.circle cx="760" cy="430" r="440" strokeWidth="0.6" strokeOpacity="0.18" {...desenhar(0.3, 2.4)} />
          <m.circle cx="120" cy="980" r="300" strokeWidth="0.8" strokeOpacity="0.2" {...desenhar(0.5, 2.2)} />
        </svg>
        {estrelas.map((e, i) => (
          <m.span
            key={i}
            className="absolute block text-champagne"
            style={{ top: e.top, left: e.left, width: e.size, height: e.size }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={animar ? { opacity: [0, 0.6, 0.2, 0.6], scale: [0.4, 1, 0.8, 1] } : { opacity: reduce ? 0.6 : 0 }}
            transition={{ duration: 4, delay: 0.8 + e.delay, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          >
            <Star className="size-full" />
          </m.span>
        ))}
      </div>
      <StarField tom="escuro" />

      <div className="container-site grid grid-cols-1 min-h-[100svh] items-center gap-14 pb-20 pt-[calc(var(--header-h)+40px)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-[calc(var(--header-h)+32px)]">
        {/* Texto */}
        <div className="relative z-10 text-center lg:text-left">
          <m.p {...fade(0.05)} className="label inline-flex items-center gap-3">
            <span aria-hidden="true" className="hidden h-px w-10 bg-champagne lg:block" />
            Harmonização Facial · São Gonçalo
          </m.p>

          <h1 id="hero-title" className="mt-6 text-[44px] leading-[1.02] text-offwhite sm:text-[60px] lg:text-[78px] xl:text-[86px]">
            <m.span {...fade(0.15)} className="block">
              Realce o que
            </m.span>
            <m.span {...fade(0.25)} className="block">
              já é{' '}
              <em className="relative inline-block font-medium italic text-champagne">
                seu
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 20"
                  className="absolute -bottom-1 left-0 w-full text-champagne lg:-bottom-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <m.path d="M3 14 C 30 4, 80 4, 117 11" {...desenhar(0.9, 0.9)} />
                </svg>
              </em>
              ,
            </m.span>
            <m.span {...fade(0.35)} className="block text-[0.78em] italic text-offwhite/90">
              com naturalidade.
            </m.span>
          </h1>

          <m.p {...fade(0.5)} className="mx-auto mt-7 max-w-[32rem] text-[17px] text-nevoa lg:mx-0 lg:text-[18px]">
            Avaliação individual, planejamento do seu rosto e procedimentos feitos com técnica e cuidado, por
            uma cirurgiã-dentista.
          </m.p>

          <m.div {...fade(0.62)} className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button asChild variant="whats">
              <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                Agendar minha avaliação
              </a>
            </Button>
            <Button asChild variant="outlineLight">
              <a href="#procedimentos">
                Ver procedimentos
                <ArrowDown strokeWidth={1.5} />
              </a>
            </Button>
          </m.div>

          <m.p {...fade(0.74)} className="mt-8 text-[13px] tracking-[0.04em] text-nevoa">
            {site.cro} · Atendimento em Alcântara-SG
          </m.p>
        </div>

        {/* Composição visual */}
        <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[400px] lg:mr-0 lg:max-w-[460px]">
          {/* arcos de contorno atrás da foto */}
          <m.div
            aria-hidden="true"
            className="absolute -inset-x-5 -top-5 bottom-10 rounded-t-full border border-champagne/50"
            {...fade(0.3)}
          />
          <m.div
            aria-hidden="true"
            className="absolute -inset-x-10 -top-10 bottom-20 hidden rounded-t-full border border-champagne/20 sm:block"
            {...fade(0.4)}
          />

          {/* foto principal em arco, revelada de baixo para cima */}
          <m.div
            className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-petroleo shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]"
            initial={reduce ? undefined : { clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={reduce ? undefined : ready ? { clipPath: 'inset(0% 0% 0% 0%)' } : { clipPath: 'inset(100% 0% 0% 0%)' }}
            transition={{ duration: 1.1, delay: 0.2, ease }}
          >
            <m.video
              src="/videos/hero-atendimento.mp4"
              poster="/videos/hero-atendimento-capa.jpg"
              aria-label="Vídeo da Dra. Laryssa Vargas fazendo a marcação facial de uma paciente no consultório"
              width={720}
              height={900}
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              className="size-full object-cover object-[50%_30%]"
              initial={reduce ? undefined : { scale: 1.15 }}
              animate={reduce ? undefined : ready ? { scale: 1 } : { scale: 1.15 }}
              transition={{ duration: 1.6, delay: 0.2, ease }}
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-petroleo-escuro/45 via-transparent to-transparent" />
          </m.div>

          {/* close de resultado num círculo */}
          <m.div
            className="absolute -bottom-8 -left-6 size-[128px] rounded-full border-[5px] border-petroleo-escuro shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] sm:-left-12 sm:size-[150px]"
            initial={reduce ? undefined : { opacity: 0, scale: 0.6 }}
            animate={reduce ? undefined : ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.7, delay: 0.9, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <img
              src="/fotos/hero-labios.jpg"
              alt="Close de lábios com preenchimento de aspecto natural"
              width={480}
              height={480}
              className="size-full rounded-full object-cover"
            />
            <span aria-hidden="true" className="absolute -inset-2.5 rounded-full border border-champagne/70" />
          </m.div>

          {/* selo giratório */}
          <m.div
            className="absolute -right-3 top-[38%] sm:-right-10"
            initial={reduce ? undefined : { opacity: 0, scale: 0.7, rotate: -30 }}
            animate={reduce ? undefined : ready ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.7, rotate: -30 }}
            transition={{ duration: 0.8, delay: 1.1, ease }}
          >
            <SeloGiratorio animar={animar} />
          </m.div>

          {/* etiqueta de credencial */}
          <m.div
            className="absolute -bottom-4 right-0 flex items-center gap-3 rounded-full border border-champagne/40 bg-petroleo-escuro/80 py-2.5 pl-3 pr-5 backdrop-blur-md sm:-right-6"
            {...fade(1.2)}
          >
            <span className="grid size-8 place-items-center rounded-full bg-champagne/15 text-champagne">
              <Star className="size-3.5" />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-[13px] font-medium text-offwhite">Harmonização Facial</span>
              <span className="block text-[11.5px] text-nevoa">{site.cro}</span>
            </span>
          </m.div>
        </div>
      </div>

      {/* indicador de rolagem */}
      <m.a
        href="#sobre"
        aria-label="Rolar para a próxima seção"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-champagne-claro lg:flex"
        {...fade(1.3)}
      >
        <span className="label !text-[10px] !text-champagne-claro">Role</span>
        <span className="relative h-10 w-px overflow-hidden bg-champagne/30">
          <m.span
            className="absolute inset-x-0 top-0 h-1/2 bg-champagne"
            animate={animar ? { y: ['-100%', '200%'] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </m.a>
    </section>
  )
}
