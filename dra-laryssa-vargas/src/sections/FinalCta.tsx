import { Button } from '@/components/ui/button'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Divider } from '@/components/Divider'
import { Reveal } from '@/components/Reveal'
import { site } from '@/data/site'

export function FinalCta() {
  return (
    <ArchSection aria-labelledby="cta-title" className="section on-dark relative isolate overflow-hidden bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[calc(50%-260px)] top-16 size-[520px] rounded-full border border-champagne/25" />
      </div>
      <Reveal className="container-site relative text-center">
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
