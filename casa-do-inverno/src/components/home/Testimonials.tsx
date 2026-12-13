import { SITE } from "@/lib/site";
import type { Testimonial } from "@/lib/types";
import { SectionTitle } from "./SectionTitle";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section aria-labelledby="depoimentos" className="bg-cream-deep">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle id="depoimentos" eyebrow="Quem compra, volta" title="Depoimentos" />
        <div className="grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <figure key={t.id} className="bg-cream p-8">
              <p aria-label={`Nota ${t.rating} de 5`} className="text-gold">{"★".repeat(t.rating)}</p>
              <blockquote className="mt-4 font-serif text-xl leading-snug">“{t.text}”</blockquote>
              <figcaption className="eyebrow mt-6 text-ink-soft">{t.name}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-sm hover:bg-ink hover:text-cream">
            <span className="text-gold" aria-hidden="true">★</span> 5,0 no Google · ver avaliações
          </a>
        </div>
      </div>
    </section>
  );
}
