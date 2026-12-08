import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { Star } from '@/components/Divider'

/** Depoimentos reais recebidos por WhatsApp (publicados com autorização das pacientes). */
const depoimentos = [
  {
    procedimento: 'Harmonização facial',
    texto:
      'Ficou incrivelmente perfeita a harmonização! Acho que nem vai precisar de retoque. Era o glow que eu precisava pra autoestima voltar e eu completar 31 anos em paz. Amei! Você é incrível ❤️',
  },
  {
    procedimento: 'Preenchimento labial',
    texto:
      'Não sei como fiquei a vida toda sem isso. Eu achei que tinha boca volumosa e não precisava disso... Gente, eu amei! 🥰',
    fotos: { antes: '/fotos/depoimento-labios-antes.webp', depois: '/fotos/depoimento-labios-depois.webp' },
  },
]

function Aspas() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" className="h-5 w-7 text-champagne" fill="currentColor">
      <path d="M0 24V14C0 6.3 4.2 1.6 12.4 0l1.4 3.4C9.4 4.8 7.2 7.6 7 12h6v12H0Zm18 0V14c0-7.7 4.2-12.4 12.4-14l1.4 3.4c-4.4 1.4-6.6 4.2-6.8 8.6h6v12H18Z" />
    </svg>
  )
}

export function Testimonials() {
  return (
    <section id="depoimentos" aria-labelledby="dep-title" className="section relative isolate bg-areia pb-10 lg:pb-14">
      <div className="container-site">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Depoimentos</Eyebrow>
          <h2 id="dep-title" className="h2 mt-5">
            O que dizem as <em>pacientes</em>
          </h2>
          <p className="mt-4 text-apoio">Mensagens reais, recebidas pelo WhatsApp depois do atendimento.</p>
        </Reveal>

        <ul className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
          {depoimentos.map((d, i) => (
            <Reveal
              as="li"
              key={d.procedimento}
              delay={i * 0.1}
              className="flex flex-col rounded-2xl border border-champagne/50 bg-offwhite p-6 shadow-[0_24px_50px_-36px_rgba(31,59,67,0.5)] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <Aspas />
                <span className="flex gap-1 text-champagne" role="img" aria-label="Avaliação positiva">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <Star key={k} className="size-3" />
                  ))}
                </span>
              </div>
              <blockquote className="mt-4 font-serif text-[21px] italic leading-snug text-tinta sm:text-[23px]">
                {d.texto}
              </blockquote>

              {d.fotos && (
                <div className="mt-5 grid grid-cols-2 gap-2 overflow-hidden rounded-xl">
                  {(['antes', 'depois'] as const).map((k) => (
                    <figure key={k} className="relative m-0 aspect-[4/3]">
                      <SafeImage
                        src={d.fotos[k]}
                        alt={`Lábios ${k} do preenchimento labial, foto enviada pela paciente`}
                        width={520}
                        height={360}
                      />
                      <figcaption
                        className={`label absolute bottom-2 left-2 rounded-full px-2.5 py-1 !text-[10px] ${
                          k === 'antes' ? 'bg-offwhite/90 !text-tinta' : 'bg-petroleo/90 !text-offwhite'
                        }`}
                      >
                        {k === 'antes' ? 'Antes' : 'Depois'}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}

              <p className="mt-auto pt-5 text-[13px] font-medium uppercase tracking-[0.16em] text-dourado">
                Paciente · {d.procedimento}
              </p>
            </Reveal>
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-xl text-center text-[13px] text-apoio">
          Depoimentos publicados com autorização. Os resultados variam de pessoa para pessoa.
        </p>
      </div>
    </section>
  )
}
