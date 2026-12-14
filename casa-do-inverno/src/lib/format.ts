const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatBRL(n: number): string {
  return brl.format(n);
}

export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "Único", "unico", "U" e "Tamanho único" significam que não há tamanho para escolher. */
export function isSingleSize(label: string | null | undefined): boolean {
  const s = (label ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
  return s === "unico" || s === "u" || s === "tamanho unico";
}
