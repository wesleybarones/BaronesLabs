import { Check } from 'lucide-react'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'

const itens = [
  'Quem quer realçar os próprios traços sem perder a naturalidade.',
  'Quem tem dúvidas e prefere uma avaliação honesta antes de decidir.',
  'Quem nunca fez harmonização e quer começar com segurança e orientação.',
  'Quem busca um atendimento tranquilo, com tempo para conversar.',
  'Quem deseja um planejamento pensado para o rosto como um todo.',
  'Quem mora em São Gonçalo, Niterói, Itaboraí ou região.',
]

export function ForWhom() {
  return (
    <ArchSection
      fundo="bg-[linear-gradient(to_bottom,var(--color-areia)_50%,var(--color-offwhite)_50%)]"
      aria-labelledby="pq-title" className="section on-dark relative isolate bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal>
          <Eyebrow>Para quem é</Eyebrow>
          <h2 id="pq-title" className="h2 mt-5">
            Talvez seja o <em>seu</em> momento
          </h2>
          <p className="mt-5 max-w-md text-nevoa">
            A harmonização facial não é sobre mudar o rosto. É sobre se sentir bem com ele.
          </p>
        </Reveal>
        <ul className="divide-y divide-champagne/30 border-y border-champagne/30">
          {itens.map((t, i) => (
            <Reveal as="li" key={t} delay={i * 0.05} className="flex items-start gap-4 py-5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-champagne text-champagne">
                <Check className="size-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="text-[16px] text-offwhite">{t}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </ArchSection>
  )
}
