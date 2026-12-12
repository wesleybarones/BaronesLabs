import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: id === "topo" ? 0 : -80, duration: 1.2 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function scrollToEl(el: HTMLElement | null, offset = -80) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}
