"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveProduct } from "@/app/admin/actions/products";
import { type ProductInput, parsePrice, validateProductInput } from "@/lib/admin/product-input";
import { formatBRL } from "@/lib/format";
import { type Audience, CATEGORIES, type Category, type Product, type SizeOption, type Theme } from "@/lib/types";
import { ImageUploader, type Photo } from "./ImageUploader";
import { SizeChips } from "./SizeChips";

const field = "mt-1 block w-full min-h-12 border border-ink/30 bg-white px-3 text-base";
const priceText = (n: number | null | undefined) => (n == null ? "" : formatBRL(n).replace(/R\$\s?/, "").trim());

export function ProductForm({ product, initialStatus }: { product?: Product; initialStatus?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<string | null>(initialStatus ?? null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState<Category>(product?.category ?? "verao");
  const [theme, setTheme] = useState<Theme | "">(product?.theme ?? "");
  const [audience, setAudience] = useState<Audience>(product?.audience ?? "adulto");
  const [price, setPrice] = useState(priceText(product?.price));
  const [promo, setPromo] = useState(priceText(product?.promo_price));
  const [sizes, setSizes] = useState<SizeOption[]>(product?.sizes ?? []);
  const [colors, setColors] = useState((product?.colors ?? []).join(", "));
  const [photos, setPhotos] = useState<Photo[]>(
    (product?.images ?? []).map((path, i) => ({ path, alt: product?.image_alts[i] ?? "" })),
  );
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [visible, setVisible] = useState(product?.visible ?? true);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const parsedPrice = parsePrice(price);
    const input: ProductInput = {
      id: product?.id,
      name,
      description,
      category,
      theme: category === "fantasias" ? (theme || null) : null,
      audience,
      price: parsedPrice ?? Number.NaN,
      promo_price: parsePrice(promo),
      sizes,
      colors: colors.split(",").map((c) => c.trim()).filter(Boolean),
      images: photos.map((p) => p.path),
      image_alts: photos.map((p) => p.alt),
      featured,
      visible,
    };
    const invalid = validateProductInput(input);
    if (invalid) return setError(invalid);
    setError(null);
    start(async () => {
      try {
        const res = await saveProduct(input);
        if (!res.ok) return setError(res.error);
        if (product) {
          setStatus("Produto salvo");
          router.refresh();
        } else {
          router.replace(`/admin/produtos/${res.id}?salvo=1`);
        }
      } catch {
        setError("Não foi possível salvar. Verifique a conexão e tente de novo.");
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <label className="block text-sm font-semibold">
        Nome
        <input value={name} onChange={(e) => setName(e.target.value)} required className={field} />
      </label>

      <label className="block text-sm font-semibold">
        Categoria
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className={field}>
          {(Object.keys(CATEGORIES) as Category[]).map((c) => <option key={c} value={c}>{CATEGORIES[c].label}</option>)}
        </select>
      </label>

      {category === "fantasias" && (
        <label className="block text-sm font-semibold">
          Tema
          <select value={theme} onChange={(e) => setTheme(e.target.value as Theme | "")} required className={field}>
            <option value="">Escolha…</option>
            <option value="carnaval">Carnaval</option>
            <option value="halloween">Halloween</option>
          </select>
        </label>
      )}

      <fieldset>
        <legend className="text-sm font-semibold">Público</legend>
        <div className="mt-2 flex gap-2">
          {(["adulto", "infantil"] as Audience[]).map((a) => (
            <label key={a} className={`flex min-h-12 flex-1 items-center justify-center gap-2 border text-sm ${audience === a ? "border-ink bg-ink text-cream" : "border-ink/30 bg-white"}`}>
              <input type="radio" name="audience" value={a} checked={audience === a} onChange={() => setAudience(a)} className="sr-only" />
              {a === "adulto" ? "Adulto" : "Infantil"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-semibold">
          Preço
          <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="79,90" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Preço promocional (opcional)
          <input inputMode="decimal" value={promo} onChange={(e) => setPromo(e.target.value)} className={field} />
        </label>
      </div>

      <SizeChips value={sizes} onChange={setSizes} />

      <label className="block text-sm font-semibold">
        Cores (separadas por vírgula)
        <input value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Preto, Vermelho" className={field} />
      </label>

      <label className="block text-sm font-semibold">
        Descrição
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={`${field} py-2`} />
      </label>

      <ImageUploader value={photos} onChange={setPhotos} />

      <div className="space-y-2">
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-5 w-5" />
          Visível no site
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-5 w-5" />
          Destaque na página inicial
        </label>
      </div>

      {error && <p role="alert" className="border border-red-700 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {status && <p role="status" className="border border-green-700 bg-green-50 p-3 text-sm text-green-800">{status}</p>}

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-ink/10 bg-cream px-4 py-3">
        <Link href="/admin/produtos" className="flex min-h-12 items-center px-4 text-sm underline">Voltar</Link>
        <button type="submit" disabled={pending} className="min-h-12 flex-1 bg-ink text-sm uppercase tracking-widest text-cream disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar produto"}
        </button>
      </div>
    </form>
  );
}
