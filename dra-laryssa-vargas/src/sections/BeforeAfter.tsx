import { useState } from 'react'
import { Divider } from '@/components/Divider'
import { StarField } from '@/components/StarField'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CompareSlider } from '@/components/CompareSlider'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { antesDepois } from '@/data/antesDepois'

export function BeforeAfter() {
  // No celular, mostra 3 casos e libera o restante sob demanda
  const [todos, setTodos] = useState(false)
  if (antesDepois.length === 0) return null
  const MOBILE = 3

  return (
    <section id="antes-e-depois" aria-labelledby="ad-title" className="section relative isolate">
      <StarField tom="claro" />
      <div className="container-site">
        <Divider className="mx-auto mb-16 max-w-md" />
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Antes e depois</Eyebrow>
          <h2 id="ad-title" className="h2 mt-5">
            Mudanças <em>sutis</em>, que respeitam você
          </h2>
          <p className="mt-5 text-apoio">Arraste a linha para comparar.</p>
        </Reveal>

        <ul className="mx-auto mt-14 grid grid-cols-1 max-w-6xl gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {antesDepois.map((c, i) => (
            <Reveal
              as="li"
              key={c.id}
              delay={(i % 3) * 0.08}
              className={`mx-auto w-full max-w-[360px] ${!todos && i >= MOBILE ? 'hidden sm:block' : ''}`}
            >
              <CompareSlider antes={c.antes} depois={c.depois} alt={c.alt} procedimento={c.procedimento} />
            </Reveal>
          ))}
        </ul>

        {!todos && antesDepois.length > MOBILE && (
          <div className="mt-10 text-center sm:hidden">
            <Button variant="outline" onClick={() => setTodos(true)}>
              Ver mais casos
              <ChevronDown strokeWidth={1.5} />
            </Button>
          </div>
        )}

        <p className="mx-auto mt-12 max-w-xl text-center text-[14px] text-apoio">
          Imagens ilustrativas de casos reais, com autorização das pacientes. Os resultados variam de pessoa
          para pessoa.
        </p>
      </div>
    </section>
  )
}
