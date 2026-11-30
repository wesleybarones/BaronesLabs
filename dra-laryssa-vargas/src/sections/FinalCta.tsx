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
      {/* anel do logo em movimento: gira devagar com uma estrela em órbita */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[calc(50%-260px)] top-16 size-[520px]">
          <svg viewBox="0 0 520 520" className="absolute inset-0 size-full" fill="none">
            <circle cx="260" cy="260" r="258" stroke="#CBA66A" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="260" cy="260" r="244" stroke="#CBA66A" strokeOpacity="0.14" strokeWidth="0.8" />
          </svg>
          <svg viewBox="0 0 520 520" className="anel-orbita absolute inset-0 size-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="cometa" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#CBA66A" stopOpacity="0" />
                <stop offset="1" stopColor="#F4E3BF" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            {/* rastro dourado */}
            <path d="M 2 260 A 258 258 0 0 1 260 2" stroke="url(#cometa)" strokeWidth="1.6" strokeLinecap="round" />
            {/* estrela de quatro pontas na ponta do rastro */}
            <path d="M260 -9c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z" fill="#F4E3BF" />
          </svg>
          <svg viewBox="0 0 520 520" className="anel-orbita-inversa absolute inset-0 size-full" fill="none">
            <path d="M 260 504 A 244 244 0 0 1 16 260" stroke="#CBA66A" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
            <circle cx="16" cy="260" r="2.4" fill="#CBA66A" />
          </svg>
        </div>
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
        <Button asChild variant="whats" className="mt-10 min-h-14 px-9 text-[15px]">
          <a href={site.whatsapp.link} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            Agendar pelo WhatsApp
          </a>
        </Button>
      </div>
    </section>
  )
}
