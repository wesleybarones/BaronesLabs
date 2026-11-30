import { CompareSlider } from '@/components/CompareSlider'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { antesDepois } from '@/data/antesDepois'

export function BeforeAfter() {
  if (antesDepois.length === 0) return null

  return (
    <section id="antes-e-depois" aria-labelledby="ad-title" className="section">
      <div className="container-site">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Antes e depois</Eyebrow>
          <h2 id="ad-title" className="h2 mt-5">
            Mudanças <em>sutis</em>, que respeitam você
          </h2>
          <p className="mt-5 text-apoio">Arraste a linha para comparar.</p>
        </Reveal>

        <ul className="mx-auto mt-14 grid max-w-5xl gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {antesDepois.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.08} className="mx-auto w-full max-w-[340px]">
              <CompareSlider antes={c.antes} depois={c.depois} alt={c.alt} procedimento={c.procedimento} />
            </Reveal>
          ))}
        </ul>

        <p className="mx-auto mt-12 max-w-xl text-center text-[14px] text-apoio">
          Imagens ilustrativas de casos reais, com autorização das pacientes. Os resultados variam de pessoa
          para pessoa.
        </p>
      </div>
    </section>
  )
}
