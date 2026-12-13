"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { imageUrl } from "@/lib/images";

export function Gallery({ images, alts, name }: { images: string[]; alts: string[]; name: string }) {
  const [ref, embla] = useEmblaCarousel();
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    if (!embla) return;
    const on = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", on);
    return () => {
      embla.off("select", on);
    };
  }, [embla]);

  return (
    <div>
      <div ref={ref} className="overflow-hidden bg-cream-deep">
        <div className="flex">
          {images.map((src, i) => (
            <div key={src + i} className="relative aspect-[4/5] min-w-0 flex-[0_0_100%]">
              <Image src={imageUrl(src)} alt={alts[i] || `${name}, foto ${i + 1}`} fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button key={src + i} type="button" onClick={() => embla?.scrollTo(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === selected}
              className={`relative h-20 w-16 shrink-0 overflow-hidden border-2 ${i === selected ? "border-ink" : "border-transparent opacity-70"}`}>
              <Image src={imageUrl(src)} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
