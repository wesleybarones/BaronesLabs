"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { applyCatalogFilters, parseCatalogFilters, sizesInCatalog } from "@/lib/catalog";
import { CATEGORIES, type Category, type Product } from "@/lib/types";

type Params = Record<string, string>;

function useHref() {
  const pathname = usePathname();
  const sp = useSearchParams();
  return (key: string, value: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (value === null) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
}

function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} aria-current={active ? "true" : undefined}
      className={`whitespace-nowrap border px-3 py-1.5 text-sm transition ${active ? "border-accent bg-accent text-accent-ink" : "border-ink/25 hover:border-ink"}`}>
      {children}
    </Link>
  );
}

export function CatalogView({ category, products }: { category: Category; products: Product[] }) {
  const sp = useSearchParams();
  const params: Params = Object.fromEntries(sp.entries());
  const filters = parseCatalogFilters(params);
  const href = useHref();
  const shown = applyCatalogFilters(products, filters);
  const theme = filters.theme === "halloween" ? "halloween" : category;
  const sizes = sizesInCatalog(products);

  return (
    <main data-theme={theme}>
      <section className="bg-accent text-accent-ink transition-colors">
        <div className="mx-auto max-w-6xl px-5 py-14 text-center">
          <p className="eyebrow opacity-80">Casa do Inverno</p>
          <h1 className="title-serif mt-2 text-5xl sm:text-6xl">
            {filters.theme === "halloween" ? "Halloween" : filters.theme === "carnaval" ? "Carnaval" : CATEGORIES[category].label}
          </h1>
          <p className="mt-3 opacity-90">{CATEGORIES[category].tagline}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5">
        <nav aria-label="Filtros" className="space-y-3 border-b border-ink/10 py-6">
          {category === "fantasias" && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <span className="eyebrow self-center pr-2 text-ink-soft">Tema</span>
              <FilterChip href={href("tema", null)} active={!filters.theme}>Todas</FilterChip>
              <FilterChip href={href("tema", "carnaval")} active={filters.theme === "carnaval"}>Carnaval</FilterChip>
              <FilterChip href={href("tema", "halloween")} active={filters.theme === "halloween"}>Halloween</FilterChip>
            </div>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <span className="eyebrow self-center pr-2 text-ink-soft">Público</span>
            <FilterChip href={href("publico", null)} active={!filters.audience}>Todos</FilterChip>
            <FilterChip href={href("publico", "infantil")} active={filters.audience === "infantil"}>Infantil</FilterChip>
            <FilterChip href={href("publico", "adulto")} active={filters.audience === "adulto"}>Adulto</FilterChip>
          </div>
          {sizes.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <span className="eyebrow self-center pr-2 text-ink-soft">Tamanho</span>
              <FilterChip href={href("tamanho", null)} active={!filters.size}>Todos</FilterChip>
              {sizes.map((s) => (
                <FilterChip key={s} href={href("tamanho", s)} active={filters.size === s}>{s}</FilterChip>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <label htmlFor="ordem" className="eyebrow text-ink-soft">Ordenar</label>
            <select id="ordem" value={filters.sort ?? "novidades"} className="border border-ink/25 bg-transparent px-2 py-1.5 text-sm"
              onChange={(e) => window.history.pushState(null, "", href("ordem", e.target.value === "novidades" ? null : e.target.value))}>
              <option value="novidades">Novidades</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
            </select>
            <span className="ml-auto text-sm text-ink-soft" aria-live="polite">{shown.length} {shown.length === 1 ? "produto" : "produtos"}</span>
          </div>
        </nav>

        {shown.length === 0 ? (
          <div className="py-24 text-center">
            <p className="title-serif text-3xl">Novidades chegando</p>
            <p className="mt-3 text-ink-soft">Ainda não temos peças com esses filtros. Siga a gente no Instagram para ver o que chega primeiro.</p>
            <a href="https://www.instagram.com/casadoinvernoalcantara" target="_blank" rel="noopener noreferrer" className="mt-6 inline-block border border-ink px-5 py-3 text-xs uppercase tracking-[0.2em]">
              @casadoinvernoalcantara
            </a>
          </div>
        ) : (
          <div data-testid="catalog-grid" className="grid grid-cols-2 gap-x-4 gap-y-10 py-10 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
          </div>
        )}
      </div>
    </main>
  );
}
