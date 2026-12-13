import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { getProducts } from "@/lib/queries";
import { CATEGORIES, type Category } from "@/lib/types";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(CATEGORIES) as Category[]).map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES[category as Category];
  if (!c) return {};
  return { title: c.label, description: `${c.tagline} Casa do Inverno, Alcântara — São Gonçalo.`, alternates: { canonical: `/${category}` } };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!(category in CATEGORIES)) notFound();
  const products = await getProducts({ category: category as Category });
  return (
    <Suspense>
      <CatalogView category={category as Category} products={products} />
    </Suspense>
  );
}
