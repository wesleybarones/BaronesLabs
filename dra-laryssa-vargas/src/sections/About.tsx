import { GraduationCap, Sparkles } from 'lucide-react'
import { ArchSection } from '@/components/ArchSection'
import { StarField } from '@/components/StarField'
import { InstagramIcon } from '@/components/BrandIcons'
import { Eyebrow } from '@/components/Eyebrow'
import { PhotoFrame } from '@/components/PhotoFrame'
import { Reveal } from '@/components/Reveal'
import { LoopVideo } from '@/components/LoopVideo'
import { site } from '@/data/site'

export function About() {
  return (
    <ArchSection id="sobre" aria-labelledby="sobre-title" className="section on-dark relative isolate bg-petroleo text-offwhite">
      <StarField tom="escuro" />
      <div className="container-site grid grid-cols-1 items-center gap-12 md:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal className="mx-auto w-full max-w-[300px] lg:max-w-[380px]">
          <div className="relative">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[50%] border border-champagne/70" />
            <PhotoFrame parallax shape="oval" className="aspect-[3/4]">
              <LoopVideo
                src="/videos/sobre-apresentacao.mp4"
                poster="/videos/sobre-apresentacao-capa.webp"
                posterParado="/videos/sobre-apresentacao-final.webp"
                umaVez
                label="Vídeo de apresentação da Dra. Laryssa Vargas no consultório, sorrindo de braços cruzados"
                className="object-[50%_20%]"
              />
            </PhotoFrame>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <Eyebrow>Sobre a Dra. Laryssa</Eyebrow>
            <h2 id="sobre-title" className="h2 mt-5">
              Olá, eu sou a <em>Dra. Laryssa</em> Vargas.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-6 max-w-xl text-nevoa">
              Sou cirurgiã-dentista e me dedico à Harmonização Facial. Acredito em um cuidado feito com
              calma: escuto o que você deseja, analiso o seu rosto como um todo e só então definimos juntos
              o que faz sentido para você.
            </p>
            <p className="mt-4 max-w-xl text-nevoa">
              Meu compromisso é com a naturalidade e com a segurança em cada etapa, para que você se
              reconheça no espelho, só que ainda mais à vontade com a sua própria imagem.
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <ul className="mt-8 grid grid-cols-1 gap-4 border-t border-champagne/40 pt-8 sm:grid-cols-2">
              <li className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-champagne" strokeWidth={1.25} aria-hidden="true" />
                <span className="text-[15px] leading-snug">{site.formacao}</span>
              </li>
              <li className="flex items-start gap-3">
                <Sparkles className="mt-0.5 size-5 shrink-0 text-champagne" strokeWidth={1.25} aria-hidden="true" />
                <span className="text-[15px] leading-snug">
                  {site.especialidade} · {site.cro}
                </span>
              </li>
            </ul>
            <a
              href={site.instagram.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-11 items-center gap-3 text-offwhite underline decoration-champagne underline-offset-[6px] transition-colors hover:text-champagne-claro"
            >
              <InstagramIcon className="size-5" />
              Acompanhe no Instagram {site.instagram.usuario}
            </a>
          </Reveal>
        </div>
      </div>
    </ArchSection>
  )
}
