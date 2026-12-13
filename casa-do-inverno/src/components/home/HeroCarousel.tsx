"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { imageUrl } from "@/lib/images";
import type { Banner } from "@/lib/types";

const INTERVAL_MS = 5000;

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const paused = hovered || focused || touched || userPaused || reduceMotion;

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    onSelect();
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  useEffect(() => {
    if (!embla || paused || banners.length < 2) return;
    const id = window.setInterval(() => embla.scrollNext(), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [embla, paused, banners.length]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);

  if (banners.length === 0) return <DefaultHero />;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Destaques da loja"
      data-paused={paused ? "true" : "false"}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onTouchStart={() => setTouched(true)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {banners.map((b, i) => (
            <div
              key={b.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${banners.length}`}
              aria-hidden={i !== selected}
              className="relative min-w-0 flex-[0_0_100%]"
            >
              <div className="relative h-[72svh] max-h-[680px] min-h-[420px] w-full">
                <Image src={imageUrl(b.image)} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-16 text-cream">
                  {b.subtitle && <p className="eyebrow text-cream/85">{b.subtitle}</p>}
                  {b.title && <h2 className="title-serif mt-3 max-w-xl text-4xl sm:text-6xl">{b.title}</h2>}
                  {b.cta_href && b.cta_label && (
                    <Link
                      href={b.cta_href}
                      tabIndex={i === selected ? 0 : -1}
                      className="mt-6 inline-block border border-cream px-6 py-3 text-xs uppercase tracking-[0.2em] transition hover:bg-cream hover:text-ink"
                    >
                      {b.cta_label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-6xl items-center justify-between px-5">
          <div className="flex gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Ir para o destaque ${i + 1}`}
                aria-current={i === selected}
                onClick={() => embla?.scrollTo(i)}
                className={`h-2 rounded-full transition-all ${i === selected ? "w-6 bg-cream" : "w-2 bg-cream/50"}`}
              />
            ))}
          </div>
          <div className="flex gap-2 text-cream">
            <button type="button" aria-label={userPaused ? "Retomar" : "Pausar"} onClick={() => setUserPaused((v) => !v)} className="h-9 w-9 border border-cream/60 text-xs">
              {userPaused ? "▶" : "❚❚"}
            </button>
            <button type="button" aria-label="Anterior" onClick={prev} className="h-9 w-9 border border-cream/60">‹</button>
            <button type="button" aria-label="Próximo" onClick={next} className="h-9 w-9 border border-cream/60">›</button>
          </div>
        </div>
      )}
    </section>
  );
}

function DefaultHero() {
  return (
    <section className="bg-ink px-5 py-24 text-center text-cream">
      <p className="eyebrow text-cream/70">Alcântara · São Gonçalo</p>
      <h2 className="title-serif mx-auto mt-4 max-w-2xl text-5xl">O nome é inverno, mas aqui o verão é o ano todo</h2>
      <Link href="/verao" className="mt-8 inline-block border border-cream px-6 py-3 text-xs uppercase tracking-[0.2em]">Ver moda verão</Link>
    </section>
  );
}
