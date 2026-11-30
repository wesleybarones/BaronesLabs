import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Divider } from '@/components/Divider'
import { Reveal } from '@/components/Reveal'
import { logos, site } from '@/data/site'

export function FinalCta() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.25'] })
  const desenho = useTransform(scrollYProgress, (v) => (reduce ? 1 : v))
  const lv = useTransform(scrollYProgress, [0.75, 1], reduce ? [1, 1] : [0, 1])
  const lvEscala = useTransform(scrollYProgress, [0.75, 1], reduce ? [1, 1] : [0.7, 1])

  return (
    <ArchSection aria-labelledby="cta-title" className="section on-dark relative isolate overflow-hidden bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      {/* anel do logo que se completa com a rolagem */}
      <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 520 520" className="absolute left-[calc(50%-260px)] top-16 size-[520px] -rotate-90" fill="none">
          <circle cx="260" cy="260" r="258" stroke="#CBA66A" strokeOpacity="0.12" strokeWidth="1" />
          <m.circle cx="260" cy="260" r="258" stroke="#CBA66A" strokeOpacity="0.55" strokeWidth="1.2" style={{ pathLength: desenho }} />
          <m.circle cx="260" cy="260" r="244" stroke="#CBA66A" strokeOpacity="0.25" strokeWidth="0.8" style={{ pathLength: desenho }} />
        </svg>
      </div>
      <Reveal className="container-site relative text-center">
        <m.img
          src={logos.monoEscuro}
          alt=""
          aria-hidden="true"
          width={240}
          height={234}
          style={{ opacity: lv, scale: lvEscala }}
          className="mx-auto mb-6 w-16"
        />
        <Divider className="mx-auto max-w-[220px]" />
        <h2 id="cta-title" className="h2 mx-auto mt-8 max-w-3xl">
          Vamos conversar sobre o seu <em>sorriso</em> e o seu rosto?
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-nevoa">
          Agende sua avaliação pelo WhatsApp. Eu mesma respondo e te explico como funciona.
        </p>
        <Button asChild variant="light" className="mt-10">
          <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            Agendar pelo WhatsApp
          </a>
        </Button>
      </Reveal>
    </ArchSection>
  )
}
