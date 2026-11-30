import { BadgeCheck, MapPin, Sparkles, UserRound } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { site } from '@/data/site'

const itens = [
  { icon: BadgeCheck, texto: `Cirurgiã-dentista · ${site.cro}` },
  { icon: Sparkles, texto: 'Especialista em Harmonização Orofacial' },
  { icon: UserRound, texto: 'Avaliação individual' },
  { icon: MapPin, texto: 'Atendimento em Alcântara, São Gonçalo' },
]

export function TrustBar() {
  return (
    <section aria-label="Credenciais" className="border-y border-champagne/60 bg-areia/60">
      <ul className="container-site grid grid-cols-1 gap-x-8 gap-y-5 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {itens.map(({ icon: Icon, texto }, i) => (
          <Reveal as="li" key={texto} delay={i * 0.06} className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-champagne text-champagne">
              <Icon className="size-5" strokeWidth={1.25} aria-hidden="true" />
            </span>
            <span className="text-[15px] leading-snug text-tinta">{texto}</span>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
