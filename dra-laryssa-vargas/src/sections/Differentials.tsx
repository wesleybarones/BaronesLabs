import { useEffect, useState } from 'react'
import { HeartHandshake, Leaf, ShieldCheck, UserRoundSearch } from 'lucide-react'
import { Divider } from '@/components/Divider'
import { Eyebrow } from '@/components/Eyebrow'
import { PhotoFrame, type FrameShape } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { fotos } from '@/data/site'

const diferenciais = [
  {
    icon: UserRoundSearch,
    titulo: 'Avaliação individual',
    texto: 'Cada rosto é único. O plano nasce de uma análise feita só para você.',
  },
  {
    icon: Leaf,
    titulo: 'Naturalidade',
    texto: 'O objetivo é realçar os seus traços, sem exageros e sem mudar quem você é.',
  },
  {
    icon: ShieldCheck,
    titulo: 'Técnica e segurança',
    texto: 'Formação em Odontologia, conhecimento da anatomia facial e protocolos cuidadosos.',
  },
  {
    icon: HeartHandshake,
    titulo: 'Atendimento acolhedor',
    texto: 'Tempo para conversar, tirar dúvidas e decidir com tranquilidade.',
  },
]

const molduras: FrameShape[] = ['arch', 'circle', 'oval', 'offset']

/**
 * Galeria: verifica quais arquivos existem antes de renderizar.
 * Itens ausentes não aparecem; se nenhum existir, a galeria some sem deslocar o layout.
 */
function Gallery() {
  const [disponiveis, setDisponiveis] = useState<string[] | null>(null)

  useEffect(() => {
    let ativo = true
    Promise.all(
      fotos.galeria.map(
        (f) =>
          new Promise<string | null>((resolve) => {
            const img = new Image()
            img.onload = () => resolve(f.src)
            img.onerror = () => resolve(null)
            img.src = f.src
          }),
      ),
    ).then((r) => ativo && setDisponiveis(r.filter((x): x is string => x !== null)))
    return () => {
      ativo = false
    }
  }, [])

  if (!disponiveis || disponiveis.length === 0) return null
  const itens = fotos.galeria.filter((f) => disponiveis.includes(f.src))

  return (
    <ul className="mt-14 grid grid-cols-2 items-end gap-5 md:grid-cols-4 md:gap-8" aria-label="Galeria do consultório">
      {itens.map((f, i) => {
        const shape = molduras[i % molduras.length]
        return (
          <Reveal as="li" key={f.src} delay={i * 0.06}>
            <PhotoFrame shape={shape} className={shape === 'circle' ? 'aspect-square' : 'aspect-[3/4]'}>
              <SafeImage src={f.src} alt={f.alt} width={480} height={640} />
            </PhotoFrame>
          </Reveal>
        )
      })}
    </ul>
  )
}

export function Differentials() {
  return (
    <section aria-labelledby="dif-title" className="section">
      <div className="container-site">
        <Divider className="mx-auto mb-20 max-w-md" />
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Diferenciais</Eyebrow>
          <h2 id="dif-title" className="h2 mt-5">
            O cuidado que você <em>sente</em> desde a primeira conversa
          </h2>
        </Reveal>

        <Gallery />

        <ul className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {diferenciais.map(({ icon: Icon, titulo, texto }, i) => (
            <Reveal
              as="li"
              key={titulo}
              delay={i * 0.07}
              className="rounded-t-[120px] rounded-b-md border border-taupe/50 bg-areia/60 px-6 pb-8 pt-10 text-center"
            >
              <span className="mx-auto grid size-14 place-items-center rounded-full border border-champagne text-champagne">
                <Icon className="size-6" strokeWidth={1.25} aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-[24px] font-semibold text-tinta">{titulo}</h3>
              <p className="mt-2 text-[15px] text-apoio">{texto}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
