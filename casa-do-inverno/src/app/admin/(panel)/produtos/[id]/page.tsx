import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdmin } from "@/lib/admin";
import type { Product } from "@/lib/types";

export const metadata = { title: "Editar produto" };

export default async function EditProductPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ salvo?: string }>;
}) {
  const [{ id }, { salvo }] = await Promise.all([params, searchParams]);
  const admin = await getAdmin();
  if (!admin) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await admin.supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const product = data as Product;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="title-serif text-3xl">Editar produto</h1>
        {product.visible && <Link href={`/produto/${product.slug}`} className="text-sm underline">Ver no site</Link>}
      </div>
      <ProductForm product={product} initialStatus={salvo ? "Produto salvo" : undefined} />
    </div>
  );
}
