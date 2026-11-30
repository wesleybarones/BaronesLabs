import { ArrowDown } from 'lucide-react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { PhotoFrame } from '@/components/PhotoFrame'
import { SafeImage } from '@/components/SafeImage'
import { fotos, logos, site } from '@/data/site'

export function Hero({ ready = true }: { ready?: boolean }) {
  const reduce = useReducedMotion()
  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
          transition: { duration: 0.6, delay, ease: [0.22, 0.61, 0.36, 1] as const },
        }

  return (
    <section id="inicio" aria-labelledby="hero-title" className="pt-[calc(var(--header-h)+24px)] pb-16 lg:pb-24 lg:pt-[calc(var(--header-h)+56px)]">
      <div className="container-site grid items-center gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        {/* Foto primeiro no mobile */}
        <motion.div {...fade(0)} className="order-first mx-auto w-full max-w-[250px] sm:max-w-[320px] lg:order-last lg:max-w-[430px]">
          <div className="relative">
            <PhotoFrame shape="arch" className="aspect-[4/5]">
              <SafeImage
                src={fotos.retrato.src}
                alt={fotos.retrato.alt}
                width={700}
                height={1204}
                priority
                className="object-[50%_20%]"
              />
            </PhotoFrame>
            <div className="absolute -bottom-3 -left-3 grid size-20 place-items-center rounded-full border border-champagne bg-offwhite shadow-[0_8px_24px_-12px_rgba(31,59,67,0.35)] lg:size-24">
              <img src={logos.monoClaro} alt="" aria-hidden="true" width={240} height={234} className="w-3/4" />
            </div>
          </div>
        </motion.div>

        <div className="text-center lg:text-left">
          <motion.p {...fade(0.05)} className="label">
            Harmonização Orofacial · São Gonçalo
          </motion.p>
          <motion.h1
            {...fade(0.12)}
            id="hero-title"
            className="mt-5 text-[40px] leading-[1.05] text-tinta sm:text-[48px] lg:text-[64px]"
          >
            Realce o que já é <em>seu</em>, com naturalidade.
          </motion.h1>
          <motion.p {...fade(0.2)} className="mx-auto mt-6 max-w-[34rem] text-[17px] text-apoio lg:mx-0">
            Avaliação individual, planejamento do seu rosto e procedimentos feitos com técnica e cuidado,
            por uma cirurgiã-dentista especialista.
          </motion.p>
          <motion.div
            {...fade(0.28)}
            className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start"
          >
            <Button asChild>
              <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                Agendar minha avaliação
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="#procedimentos">
                Ver procedimentos
                <ArrowDown strokeWidth={1.5} />
              </a>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
