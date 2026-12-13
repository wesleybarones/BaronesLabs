import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/queries";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ["", "/inverno", "/verao", "/fantasias"].map((p) => ({
    url: `${SITE.url}${p}`,
    changeFrequency: "weekly" as const,
    priority: p ? 0.8 : 1,
  }));
  return [
    ...pages,
    ...products.map((p) => ({ url: `${SITE.url}/produto/${p.slug}`, lastModified: new Date(p.updated_at), priority: 0.6 })),
  ];
}
