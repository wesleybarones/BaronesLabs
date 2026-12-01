import { ArrowUpRight } from 'lucide-react'
import { StarField } from '@/components/StarField'
import { Eyebrow } from '@/components/Eyebrow'
import { PhotoFrame, type FrameShape } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { fotos, whatsappProcedimento } from '@/data/site'

type Procedimento = {
  titulo: string
  nomeMensagem: string
  descricao: string
  foto: { src: string; alt: string }
  moldura: FrameShape
}

const procedimentos: Procedimento[] = [
  {
    titulo: 'Preenchimento labial',
    nomeMensagem: 'preenchimento labial',
    descricao:
      'Contorno, hidratação e volume na medida do seu rosto, respeitando a anatomia e o desenho natural dos seus lábios.',
    foto: fotos.labios,
    moldura: 'arch',
  },
  {
    titulo: 'Botox',
    nomeMensagem: 'botox (toxina botulínica)',
    descricao:
      'A toxina botulínica suaviza linhas de expressão causadas pela contração muscular, preservando a naturalidade dos seus gestos.',
    foto: fotos.botox,
    moldura: 'offset',
  },
  {
    titulo: 'Full face',
    nomeMensagem: 'harmonização full face',
    descricao:
      'Um olhar para o rosto como um todo: proporções, equilíbrio e pequenos ajustes planejados em conjunto.',
    foto: fotos.fullFace,
    moldura: 'arch',
  },
  {
    titulo: 'Bioestimulador de colágeno',
    nomeMensagem: 'bioestimulador de colágeno',
    descricao:
      'Estimula a produção natural de colágeno pelo próprio organismo, contribuindo para a firmeza e a qualidade da pele.',
    foto: fotos.bioestimulador,
    moldura: 'offset',
  },
  {
    titulo: 'Sorriso gengival',
    nomeMensagem: 'tratamento de sorriso gengival',
    descricao:
      'A toxina botulínica pode suavizar a exposição excessiva da gengiva ao sorrir, deixando o sorriso mais equilibrado. A indicação é definida na avaliação.',
    foto: fotos.sorrisoGengival,
    moldura: 'arch',
  },
]

export function Procedures() {
  return (
    <section id="procedimentos" aria-labelledby="proc-title" className="section relative isolate">
      <StarField tom="claro" />
      <div className="container-site">
        <Reveal className="max-w-2xl">
          <Eyebrow>Procedimentos</Eyebrow>
          <h2 id="proc-title" className="h2 mt-5">
            Cuidados pensados para o <em>seu</em> rosto
          </h2>
          <p className="mt-5 text-apoio">
            Procedimentos de harmonização facial em Alcântara, São Gonçalo. Cada um começa com uma conversa e uma avaliação: a indicação é sempre individual.
          </p>
        </Reveal>

        <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-4 lg:grid-cols-6">
          {procedimentos.map((p, i) => (
            <Reveal as="li" key={p.titulo} delay={(i % 3) * 0.08} className="flex min-w-0 flex-col sm:col-span-2 sm:last:col-start-2 lg:last:col-start-auto lg:[&:nth-child(4)]:col-start-2">
              <PhotoFrame shape={p.moldura} className="aspect-[4/3.6]" outline={p.moldura === 'offset'}>
                <SafeImage src={p.foto.src} alt={p.foto.alt} width={600} height={540} />
              </PhotoFrame>
              <h3 className="mt-7 text-[26px] font-semibold text-tinta">{p.titulo}</h3>
              <p className="mt-2 text-[15.5px] text-apoio">{p.descricao}</p>
              <a
                href={whatsappProcedimento(p.nomeMensagem)}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-medium text-petroleo underline decoration-champagne underline-offset-[6px] hover:decoration-petroleo"
              >
                Falar sobre este procedimento
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">(abre o WhatsApp)</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
