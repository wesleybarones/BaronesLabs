import Image from "next/image";
import { SectionTitle } from "./SectionTitle";

export function AboutStall({ text }: { text: string }) {
  return (
    <section aria-labelledby="historia" className="mx-auto max-w-6xl px-5 py-20">
      <SectionTitle id="historia" eyebrow="Mais de 30 anos no mesmo ponto" title="Nossa história" />
      <div className="grid items-center gap-10 md:grid-cols-2">
        {/* TODO(cliente): trocar por uma foto boa da barraca (atual é a capa de um vídeo do Instagram). */}
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[320px] overflow-hidden">
          <Image src="/seed/barraca.webp" alt="A barraca da Casa do Inverno na Rua Antônio Alves, cheia de fantasias" fill sizes="320px" className="object-cover" />
        </div>
        <div>
          <p className="font-serif text-xl leading-relaxed sm:text-2xl">{text}</p>
          <p className="mt-6 text-sm text-ink-soft">
            O nome é inverno, mas aqui o verão é o ano todo — e o Carnaval e o Halloween também.
          </p>
        </div>
      </div>
    </section>
  );
}
