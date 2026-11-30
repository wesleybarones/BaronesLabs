import { MapPin, Navigation } from 'lucide-react'
import { StarField } from '@/components/StarField'
import { Button } from '@/components/ui/button'
import { Divider } from '@/components/Divider'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { site } from '@/data/site'

export function Location() {
  const e = site.endereco
  return (
    <section id="localizacao" aria-labelledby="loc-title" className="section relative isolate pt-0 lg:pt-0">
      <StarField tom="claro" />
      <div className="container-site">
        <Divider className="mx-auto mb-20 max-w-md" />
        <Reveal className="mx-auto max-w-3xl rounded-t-[200px] border border-champagne/70 bg-areia/50 px-6 pb-12 pt-16 text-center sm:px-12">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-champagne text-champagne">
            <MapPin className="size-6" strokeWidth={1.25} aria-hidden="true" />
          </span>
          <Eyebrow className="mt-6 justify-center">Localização</Eyebrow>
          <h2 id="loc-title" className="h2 mt-5">
            Em <em>Alcântara</em>, São Gonçalo
          </h2>
          <address className="mt-6 not-italic text-tinta">
            {e.rua}
            <br />
            {e.complemento}
            <br />
            {e.bairro}, {e.cidade}/{e.uf}
            <br />
            CEP {e.cep}
          </address>
          <p className="mt-4 font-serif text-[20px] italic text-petroleo">
            Também atendo pacientes de {e.tambemAtende}.
          </p>
          <Button asChild variant="outline" className="mt-8">
            <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation strokeWidth={1.5} />
              Traçar rota até o consultório
            </a>
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
