import { useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowLeft, Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { whatsappLink } from '@/data/site'
import { cn } from '@/lib/utils'

type Opcao = { id: string; rotulo: string; frase: string; indicacao?: string }

const interesses: Opcao[] = [
  { id: 'labios', rotulo: 'Lábios', frase: 'os lábios', indicacao: 'preenchimento labial' },
  { id: 'linhas', rotulo: 'Linhas de expressão', frase: 'as linhas de expressão', indicacao: 'toxina botulínica (botox)' },
  { id: 'pele', rotulo: 'Firmeza e qualidade da pele', frase: 'a firmeza da pele', indicacao: 'bioestimulador de colágeno' },
  { id: 'gengiva', rotulo: 'Gengiva aparente ao sorrir', frase: 'o sorriso gengival', indicacao: 'toxina botulínica para sorriso gengival' },
  { id: 'rosto', rotulo: 'O rosto como um todo', frase: 'o rosto como um todo', indicacao: 'harmonização full face' },
  { id: 'naosei', rotulo: 'Ainda não sei', frase: '' },
]

const experiencias: Opcao[] = [
  { id: 'nunca', rotulo: 'Nunca fiz', frase: 'Nunca fiz harmonização' },
  { id: 'manter', rotulo: 'Já fiz, quero manter ou retocar', frase: 'Já fiz harmonização e quero manter ou retocar' },
  { id: 'opiniao', rotulo: 'Já fiz e quero uma nova opinião', frase: 'Já fiz harmonização e gostaria de uma nova opinião' },
]

const momentos: Opcao[] = [
  { id: 'logo', rotulo: 'O quanto antes', frase: 'gostaria de começar o quanto antes' },
  { id: 'semanas', rotulo: 'Nas próximas semanas', frase: 'penso em começar nas próximas semanas' },
  { id: 'pesquisando', rotulo: 'Só estou pesquisando por enquanto', frase: 'por enquanto estou pesquisando' },
]

const listar = (itens: string[]) =>
  itens.length <= 1 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`

/** "os lábios" → "dos lábios", "a firmeza" → "da firmeza"… */
const contrair = (frase: string) => frase.replace(/^(os|as|o|a) /, (_, art: string) => `d${art} `)

function montarMensagem(sel: string[], exp?: Opcao, mom?: Opcao) {
  const escolhidos = interesses.filter((o) => sel.includes(o.id) && o.frase)
  const partes = ['Olá, Dra. Laryssa! Vim pelo site.']
  if (escolhidos.length) partes.push(`Tenho interesse em cuidar ${listar(escolhidos.map((o) => contrair(o.frase)))}.`)
  else partes.push('Ainda não sei qual procedimento é ideal para mim.')
  if (exp && mom) partes.push(`${exp.frase} e ${mom.frase}.`)
  partes.push('Podemos agendar uma avaliação?')
  return partes.join(' ')
}

function Cartao({
  ativo,
  onClick,
  children,
  multiplo,
}: {
  ativo: boolean
  onClick: () => void
  children: string
  multiplo?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        'flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15.5px] transition-colors duration-200',
        ativo
          ? 'border-petroleo bg-petroleo text-offwhite'
          : 'border-taupe/60 bg-offwhite text-tinta hover:border-champagne hover:bg-white',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-6 shrink-0 place-items-center border transition-colors',
          multiplo ? 'rounded-md' : 'rounded-full',
          ativo ? 'border-champagne bg-champagne text-petroleo-escuro' : 'border-taupe',
        )}
      >
        {ativo && <Check className="size-4" strokeWidth={2.5} />}
      </span>
      {children}
    </button>
  )
}

export function Quiz() {
  const [passo, setPasso] = useState(0)
  const [sel, setSel] = useState<string[]>([])
  const [exp, setExp] = useState<Opcao>()
  const [mom, setMom] = useState<Opcao>()

  const alternar = (id: string) =>
    setSel((s) => {
      if (id === 'naosei') return s.includes('naosei') ? [] : ['naosei']
      const sem = s.filter((x) => x !== 'naosei')
      return sem.includes(id) ? sem.filter((x) => x !== id) : [...sem, id]
    })

  const recomecar = () => {
    setSel([])
    setExp(undefined)
    setMom(undefined)
    setPasso(0)
  }

  const indicacoes = interesses.filter((o) => sel.includes(o.id) && o.indicacao).map((o) => o.indicacao!)
  const mensagem = montarMensagem(sel, exp, mom)

  const perguntas = [
    'O que você gostaria de cuidar?',
    'Já fez algum procedimento de harmonização?',
    'Quando você gostaria de começar?',
  ]

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="section relative isolate bg-areia pb-8 pt-4 lg:pb-12 lg:pt-6">
      <div className="container-site">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Gostou do que viu?</Eyebrow>
          <h2 id="quiz-title" className="h2 mt-5">
            Não sabe por onde <em>começar</em>?
          </h2>
          <p className="mt-4 text-apoio">Responda 3 perguntas rápidas e envie para a Dra. Laryssa pelo WhatsApp.</p>
        </Reveal>

        <Reveal
          delay={0.1}
          className="relative mx-auto mt-10 max-w-xl overflow-hidden rounded-t-[160px] rounded-b-2xl border border-champagne/70 bg-offwhite/80 px-5 pb-8 pt-14 shadow-[0_30px_60px_-40px_rgba(31,59,67,0.45)] sm:px-10"
        >
          {/* progresso */}
          <div className="mx-auto mb-7 flex max-w-[220px] items-center gap-2" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-taupe/30">
                <m.span
                  className="block h-full origin-left bg-champagne"
                  initial={false}
                  animate={{ scaleX: passo > i || passo === 3 ? 1 : passo === i ? 0.5 : 0 }}
                  transition={{ duration: 0.4 }}
                />
              </span>
            ))}
          </div>

          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {passo < 3 ? (
                <m.fieldset
                  key={passo}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <legend className="label mx-auto mb-2 block text-center">Pergunta {passo + 1} de 3</legend>
                  <p className="mb-6 text-center font-serif text-[26px] leading-tight text-tinta sm:text-[28px]">
                    {perguntas[passo]}
                  </p>

                  <div className="grid gap-2.5">
                    {passo === 0 &&
                      interesses.map((o) => (
                        <Cartao key={o.id} multiplo ativo={sel.includes(o.id)} onClick={() => alternar(o.id)}>
                          {o.rotulo}
                        </Cartao>
                      ))}
                    {passo === 1 &&
                      experiencias.map((o) => (
                        <Cartao
                          key={o.id}
                          ativo={exp?.id === o.id}
                          onClick={() => {
                            setExp(o)
                            setTimeout(() => setPasso(2), 220)
                          }}
                        >
                          {o.rotulo}
                        </Cartao>
                      ))}
                    {passo === 2 &&
                      momentos.map((o) => (
                        <Cartao
                          key={o.id}
                          ativo={mom?.id === o.id}
                          onClick={() => {
                            setMom(o)
                            setTimeout(() => setPasso(3), 220)
                          }}
                        >
                          {o.rotulo}
                        </Cartao>
                      ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    {passo > 0 ? (
                      <button
                        type="button"
                        onClick={() => setPasso((p) => p - 1)}
                        className="inline-flex min-h-11 items-center gap-2 px-1 text-[14px] text-apoio hover:text-petroleo"
                      >
                        <ArrowLeft className="size-4" strokeWidth={1.5} /> Voltar
                      </button>
                    ) : (
                      <span className="text-[13px] text-apoio">Pode escolher mais de uma</span>
                    )}
                    {passo === 0 && (
                      <Button size="sm" disabled={sel.length === 0} onClick={() => setPasso(1)}>
                        Continuar
                      </Button>
                    )}
                  </div>
                </m.fieldset>
              ) : (
                <m.div
                  key="resultado"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="text-center"
                >
                  <p className="label">Pronto!</p>
                  <p className="mt-3 font-serif text-[26px] leading-tight text-tinta sm:text-[28px]">
                    {indicacoes.length
                      ? <>O que pode ajudar: <em className="text-petroleo">{listar(indicacoes)}</em></>
                      : <>Uma <em className="text-petroleo">avaliação completa</em> é o melhor começo</>}
                  </p>
                  <p className="mx-auto mt-3 max-w-sm text-[14.5px] text-apoio">
                    A indicação é sempre feita na avaliação, depois de conversar com você e analisar o seu rosto.
                  </p>

                  <div className="mx-auto mt-6 rounded-xl border border-champagne/50 bg-offwhite p-4 text-left">
                    <p className="label mb-2 !text-[10.5px]">Sua mensagem</p>
                    <p className="text-[14.5px] leading-relaxed text-tinta">{mensagem}</p>
                  </div>

                  <Button asChild variant="whats" className="mt-6 w-full sm:w-auto">
                    <a href={whatsappLink(mensagem)} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon />
                      Enviar pelo WhatsApp
                    </a>
                  </Button>
                  <button
                    type="button"
                    onClick={recomecar}
                    className="mx-auto mt-4 flex min-h-11 items-center gap-2 text-[14px] text-apoio hover:text-petroleo"
                  >
                    <RotateCcw className="size-4" strokeWidth={1.5} /> Refazer
                  </button>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
