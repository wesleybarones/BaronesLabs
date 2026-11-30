import { Award, BadgeCheck, MapPin, Sparkles, UserRound } from 'lucide-react'
import { StarField } from '@/components/StarField'
import type { ReactNode } from 'react'
import { Reveal } from '@/components/Reveal'
import { site } from '@/data/site'

const itens: { icon: typeof Award; texto: ReactNode; chave: string }[] = [
  {
    icon: Award,
    chave: 'procedimentos',
    texto: (
      <>
        Mais de{' '}
        <strong className="font-serif text-[20px] font-semibold text-petroleo">{site.procedimentosRealizados}</strong>{' '}
        procedimentos realizados
      </>
    ),
  },
  { icon: BadgeCheck, chave: 'cro', texto: `Cirurgiã-dentista · ${site.cro}` },
  { icon: Sparkles, chave: 'hof', texto: 'Harmonização Facial' },
  { icon: UserRound, chave: 'avaliacao', texto: 'Avaliação individual' },
  { icon: MapPin, chave: 'local', texto: 'Atendimento em Alcântara-SG' },
]

export function TrustBar() {
  return (
    <section aria-label="Credenciais" className="relative isolate border-y border-champagne/60 bg-areia/60">
      <StarField tom="claro" />
      <ul className="container-site grid grid-cols-1 gap-x-8 gap-y-5 py-8 sm:grid-cols-2 lg:grid-cols-5">
        {itens.map(({ icon: Icon, texto, chave }, i) => (
          <Reveal as="li" key={chave} delay={i * 0.06} className="flex items-center gap-4">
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
