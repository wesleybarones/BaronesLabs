import Image from "next/image";
import Link from "next/link";
import { effectivePrice, isSoldOut } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import type { Product } from "@/lib/types";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const price = effectivePrice(product);
  const onPromo = price < product.price;
  const soldOut = isSoldOut(product);
  const cover = product.images[0];

  return (
    <Link href={`/produto/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
        {cover && (
          <Image
            src={imageUrl(cover)}
            alt={product.image_alts[0] || product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={`object-cover transition duration-500 group-hover:scale-[1.03] ${soldOut ? "opacity-60 grayscale" : ""}`}
          />
        )}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {soldOut && <span className="bg-ink px-2 py-1 text-[0.65rem] uppercase tracking-widest text-cream">Esgotado</span>}
          {!soldOut && onPromo && <span className="bg-accent px-2 py-1 text-[0.65rem] uppercase tracking-widest text-accent-ink">Promoção</span>}
        </div>
      </div>
      <div className="mt-3">
        <h3 className="font-serif text-lg leading-tight group-hover:underline">{product.name}</h3>
        <p className="mt-1 text-sm">
          {onPromo && <s className="mr-2 text-ink-soft">{formatBRL(product.price)}</s>}
          <span data-testid="price" className="font-semibold">{formatBRL(price)}</span>
        </p>
      </div>
    </Link>
  );
}
