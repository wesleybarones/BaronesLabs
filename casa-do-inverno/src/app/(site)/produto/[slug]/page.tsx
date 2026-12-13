import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, productJsonLd } from "@/components/seo/JsonLd";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/product/AddToCart";
import { Gallery } from "@/components/product/Gallery";
import { ProductCard } from "@/components/product/ProductCard";
import { effectivePrice } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getProductBySlug, getProducts, getSettings } from "@/lib/queries";
import { SITE } from "@/lib/site";
import { CATEGORIES } from "@/lib/types";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  const description = p.description.replace(/TODO\(cliente\)[^.]*\.?/g, "").trim() || `${p.name} na Casa do Inverno.`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/produto/${p.slug}` },
    openGraph: { type: "website", locale: "pt_BR", siteName: "Casa do Inverno", title: p.name, description, images: p.images[0] ? [{ url: imageUrl(p.images[0]), alt: p.image_alts[0] || p.name }] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, settings] = await Promise.all([getProducts({ category: product.category }), getSettings()]);
  const others = related.filter((p) => p.id !== product.id).slice(0, 4);
  const price = effectivePrice(product);
  const theme = product.theme === "halloween" ? "halloween" : product.category;
  const description = product.description.replace(/TODO\(cliente\)[^.]*\.?/g, "").trim();

  return (
    <main data-theme={theme} className="mx-auto max-w-6xl px-5 py-8">
      <JsonLd data={productJsonLd(product)} />
      <nav aria-label="Você está em" className="eyebrow mb-6 text-ink-soft">
        <Link href="/" className="hover:underline">Início</Link> / <Link href={`/${product.category}`} className="hover:underline">{CATEGORIES[product.category].label}</Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery images={product.images} alts={product.image_alts} name={product.name} />
        <div>
          <p className="eyebrow text-ink-soft">{product.audience === "infantil" ? "Infantil" : "Adulto"}</p>
          <h1 className="title-serif mt-2 text-4xl sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-xl">
            {price < product.price && <s className="mr-3 text-base text-ink-soft">{formatBRL(product.price)}</s>}
            <span className="font-semibold">{formatBRL(price)}</span>
          </p>
          {description && <p className="mt-6 leading-relaxed text-ink-soft">{description}</p>}
          <AddToCart product={product} phone={settings.whatsapp} productUrl={`${SITE.url}/produto/${product.slug}`} />
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-24">
          <h2 id="relacionados" className="title-serif text-center text-4xl">Você também pode gostar</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {others.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
