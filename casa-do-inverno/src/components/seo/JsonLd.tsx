import { effectivePrice, isSoldOut } from "@/lib/catalog";
import { imageUrl } from "@/lib/images";
import { SITE } from "@/lib/site";
import type { Product, StoreSettings } from "@/lib/types";

const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE.url}${path}`);

/** JSON dentro de <script>: "<" escapado para um nome de produto não fechar a tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function storeJsonLd(settings: StoreSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: SITE.name,
    url: SITE.url,
    image: absolute("/seed/barraca.webp"),
    telephone: `+${settings.whatsapp}`,
    description: "Barraca com mais de 30 anos em Alcântara: moda praia, moda inverno e fantasias de carnaval e Halloween.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "R. Antônio Alves",
      addressLocality: "São Gonçalo",
      addressRegion: "RJ",
      postalCode: "24710-390",
      addressCountry: "BR",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "19:00",
      },
    ],
    sameAs: [settings.instagram, SITE.mapsUrl],
    priceRange: "$",
  };
}

export function productJsonLd(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.slug,
    image: p.images.map((i) => absolute(imageUrl(i))),
    description: p.description.replace(/TODO\(cliente\)[^.]*\.?/g, "").trim() || p.name,
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/produto/${p.slug}`,
      price: effectivePrice(p).toFixed(2),
      priceCurrency: "BRL",
      availability: isSoldOut(p) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: SITE.name },
    },
  };
}
