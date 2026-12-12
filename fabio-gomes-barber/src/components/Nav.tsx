import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ADDRESS, INSTAGRAM, WA_DISPLAY } from "@/lib/fg";
import logo from "@/assets/logo.webp";
import { EASE, StatusBadge, WaButton } from "./primitives";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/lib/scroll";

const LINKS = [
  { id: "servicos", label: "Serviços" },
  { id: "fabio", label: "O Fábio" },
  { id: "clube", label: "Clube FG" },
  { id: "onde-fica", label: "Onde fica" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 80);
    setHidden(y > 400 && y > prev && !open);
  });

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = open ? "hidden" : "";
    if (open) html.dataset.menu = "open";
    else delete html.dataset.menu;
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background,border-color] duration-300",
          solid ? "glass border-b border-line" : "border-b border-transparent",
        )}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8" aria-label="Principal">
          <a href="#topo" onClick={(e) => { e.preventDefault(); go("topo"); }} className="flex items-center gap-3" aria-label="Fábio Gomes Barber, início">
            <img
              src={logo}
              alt=""
              width={52}
              height={52}
              className="size-[52px] rounded-full object-cover"
              style={{ maskImage: "radial-gradient(circle, #000 64%, transparent 71%)", WebkitMaskImage: "radial-gradient(circle, #000 64%, transparent 71%)" }}
            />
            <span className="hidden text-[11px] font-semibold uppercase leading-tight tracking-[0.3em] text-text-2 sm:block">
              Fábio Gomes
              <br />
              <span className="text-gold">Barber</span>
            </span>
          </a>
          <ul className="hidden items-center gap-9 lg:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); go(l.id); }} className="link-u text-[14px] font-medium text-text-2 transition-colors hover:text-text">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex"><StatusBadge compact /></span>
            <WaButton label="Agendar" className="hidden !h-10 !px-5 !text-[14px] md:inline-flex" />
            <button
              type="button"
              className="grid size-11 place-items-center rounded-[4px] border border-line text-gold lg:hidden"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-5">
                <span className={cn("absolute left-0 h-px w-5 bg-current transition-transform duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
                <span className={cn("absolute left-0 top-1.5 h-px w-5 bg-current transition-opacity", open && "opacity-0")} />
                <span className={cn("absolute left-0 h-px w-5 bg-current transition-transform duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto px-6 pt-[96px] lg:hidden"
            style={{
              background: "linear-gradient(180deg, rgba(10,9,8,0.92), rgba(10,9,8,0.97)), url(/leather.webp) 0 0 / 480px 480px, #0a0908",
              paddingBottom: "max(24px, env(safe-area-inset-bottom))",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.p className="eyebrow mb-4 text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
              Menu
            </motion.p>
            <ul className="border-t border-line">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.id}
                  className="border-b border-line"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, ease: EASE, duration: 0.5 }}
                >
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => { e.preventDefault(); go(l.id); }}
                    className="group flex items-center gap-4 py-[18px] active:opacity-70"
                  >
                    <span className="w-6 text-[12px] font-semibold tabular-nums tracking-[0.1em] text-gold/80">0{i + 1}</span>
                    <span className="font-display-x flex-1 text-[26px] font-extrabold uppercase leading-none text-text">{l.label}</span>
                    <svg viewBox="0 0 24 24" className="size-5 text-gold transition-transform group-active:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.div
              className="mt-auto pt-10"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5, ease: EASE }}
            >
              <div className="rounded-[10px] border border-line bg-surface/70 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-text-3">Agora</span>
                  <StatusBadge compact />
                </div>
                <div className="my-4 h-px bg-line" />
                <p className="text-[14px] leading-relaxed text-text-2">{ADDRESS}</p>
                <p className="mt-1 text-[14px] text-text-2">WhatsApp {WA_DISPLAY}</p>
                <WaButton className="mt-5 w-full" />
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="mt-4 block text-center text-[13px] font-medium text-text-3">
                  Instagram <span className="text-gold">@barbeariadofg</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
