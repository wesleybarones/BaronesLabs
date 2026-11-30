import { Eyebrow } from '@/components/Eyebrow'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { PhotoFrame } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { SafeImage } from '@/components/SafeImage'
import { fotos } from '@/data/site'

const passos = [
  {
    titulo: 'Conversa e avaliação',
    texto: 'Um momento para ouvir o que você deseja, entender sua história e analisar o seu rosto com atenção.',
  },
  {
    titulo: 'Planejamento personalizado',
    texto: 'Definimos juntos o que faz sentido para você, com explicações claras sobre cada etapa.',
  },
  {
    titulo: 'Procedimento',
    texto: 'Realizado com técnica, materiais adequados e todo o cuidado com o seu conforto e a sua segurança.',
  },
  {
    titulo: 'Acompanhamento',
    texto: 'Orientações para os dias seguintes e retorno para acompanhar a sua evolução de perto.',
  },
]

export function Process() {
  return (
    <ArchSection id="atendimento" aria-labelledby="atend-title" className="section on-dark relative isolate bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      <div className="container-site grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow>Como é o atendimento</Eyebrow>
            <h2 id="atend-title" className="h2 mt-5">
              Um passo de cada vez, <em>sem pressa</em>
            </h2>
          </Reveal>

          <ol className="relative mt-12 space-y-10 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-12 lg:space-y-0">
            {/* linha do tempo vertical no mobile */}
            <span aria-hidden="true" className="absolute bottom-4 left-[21px] top-4 w-px bg-champagne/50 lg:hidden" />
            {passos.map((p, i) => (
              <Reveal as="li" key={p.titulo} delay={i * 0.08} className="relative flex gap-5 lg:flex-col lg:gap-4">
                <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-champagne bg-petroleo font-serif text-xl text-champagne">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[24px] font-semibold text-offwhite">{p.titulo}</h3>
                  <p className="mt-2 text-[15.5px] text-nevoa">{p.texto}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="mx-auto w-full max-w-[300px] pb-16 sm:max-w-[360px] lg:max-w-[400px]">
          <div className="relative">
            <PhotoFrame shape="arch" className="aspect-[3/4]">
              <SafeImage
                src={fotos.marcacao.src}
                alt={fotos.marcacao.alt}
                width={900}
                height={1200}
                className="object-[50%_30%]"
              />
            </PhotoFrame>
            <div className="absolute -bottom-16 -left-6 size-36 rounded-full border-4 border-petroleo sm:-left-12 sm:size-44">
              <PhotoFrame shape="circle" className="size-full">
                <SafeImage
                  src={fotos.procedimento.src}
                  alt={fotos.procedimento.alt}
                  width={600}
                  height={800}
                  className="object-[45%_40%]"
                />
              </PhotoFrame>
            </div>
          </div>
        </Reveal>
      </div>
    </ArchSection>
  )
}
