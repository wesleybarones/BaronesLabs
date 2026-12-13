import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { CATEGORIES, type Category, type Product } from "@/lib/types";
import { SectionTitle } from "./SectionTitle";

export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="destaques" className="mx-auto max-w-6xl px-5 py-20">
      <SectionTitle id="destaques" eyebrow="Escolhidos da barraca" title="Destaques" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
        {products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {(Object.keys(CATEGORIES) as Category[]).map((c) => (
          <Link key={c} href={`/${c}`} data-theme={c} className="block bg-accent px-6 py-8 text-center text-accent-ink transition hover:opacity-90">
            <span className="title-serif block text-3xl">{CATEGORIES[c].label}</span>
            <span className="mt-2 block text-sm opacity-90">{CATEGORIES[c].tagline}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
