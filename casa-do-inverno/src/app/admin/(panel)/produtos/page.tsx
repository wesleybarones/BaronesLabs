import Link from "next/link";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { getAdmin } from "@/lib/admin";
import { isSoldOut } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { CATEGORIES, type Category, type Product } from "@/lib/types";

export const metadata = { title: "Produtos" };

export default async function ProductsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string; categoria?: string }> }) {
  const { q = "", categoria = "" } = await searchParams;
  const admin = await getAdmin();
  if (!admin) return null;
  let query = admin.supabase.from("products").select("*").order("updated_at", { ascending: false });
  if (categoria in CATEGORIES) query = query.eq("category", categoria);
  if (q.trim()) query = query.ilike("name", `%${q.trim().replace(/[%_]/g, "")}%`);
  const { data } = await query;
  const products = (data ?? []) as Product[];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="title-serif text-3xl">Produtos</h1>
        <Link href="/admin/produtos/novo" className="flex min-h-12 items-center bg-ink px-4 text-xs uppercase tracking-widest text-cream">Novo produto</Link>
      </div>

      <form className="flex flex-wrap gap-2" role="search">
        <label className="sr-only" htmlFor="busca">Buscar produto</label>
        <input id="busca" name="q" defaultValue={q} placeholder="Buscar pelo nome" className="min-h-11 flex-1 border border-ink/30 bg-white px-3" />
        <label className="sr-only" htmlFor="filtro-categoria">Categoria</label>
        <select id="filtro-categoria" name="categoria" defaultValue={categoria} className="min-h-11 border border-ink/30 bg-white px-2">
          <option value="">Todas</option>
          {(Object.keys(CATEGORIES) as Category[]).map((c) => <option key={c} value={c}>{CATEGORIES[c].label}</option>)}
        </select>
        <button className="min-h-11 border border-ink px-4 text-sm">Filtrar</button>
      </form>

      {products.length === 0 ? (
        <p className="text-ink-soft">Nenhum produto encontrado.</p>
      ) : (
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {products.map((p) => (
            <li key={p.id} data-slug={p.slug} className="flex gap-3 py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(p.images[0] ?? "/seed/foto-em-breve.webp")} alt="" className="h-20 w-16 shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-ink-soft">
                  {CATEGORIES[p.category].label} · {formatBRL(p.promo_price ?? p.price)}
                </p>
                <div className="mt-1 flex flex-wrap gap-1 text-[11px] uppercase tracking-wider">
                  {!p.visible && <span className="bg-ink/10 px-2 py-0.5">Oculto</span>}
                  {isSoldOut(p) && <span className="bg-red-100 px-2 py-0.5 text-red-800">Esgotado</span>}
                  {p.featured && <span className="bg-amber-100 px-2 py-0.5">Destaque</span>}
                </div>
                <ProductRowActions id={p.id} name={p.name} visible={p.visible} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
