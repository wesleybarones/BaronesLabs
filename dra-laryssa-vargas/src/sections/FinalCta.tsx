import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Star } from '@/components/Divider'
import { logos, site } from '@/data/site'

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="section on-dark relative isolate overflow-hidden bg-[linear-gradient(to_bottom,var(--color-petroleo)_0%,var(--color-petroleo)_45%,var(--color-petroleo-escuro)_100%)] text-offwhite"
    >
      {/* anel do logo (estático) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 520 520" className="absolute left-[calc(50%-260px)] top-16 size-[520px]" fill="none">
          <circle cx="260" cy="260" r="258" stroke="#CBA66A" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="260" cy="260" r="244" stroke="#CBA66A" strokeOpacity="0.2" strokeWidth="0.8" />
        </svg>
      </div>
      <div className="container-site relative text-center">
        <img src={logos.monoEscuro} alt="" aria-hidden="true" width={240} height={234} className="mx-auto mb-6 w-16" />
        <div aria-hidden="true" className="mx-auto flex max-w-[220px] items-center gap-4 text-champagne">
          <span className="h-px flex-1 bg-current opacity-70" />
          <Star className="size-3.5" />
          <span className="h-px flex-1 bg-current opacity-70" />
        </div>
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
      </div>
    </section>
  )
}
