import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ADDRESS } from "@/lib/fg";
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
    document.documentElement.style.overflow = open ? "hidden" : "";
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
            <StatusBadge compact className="hidden md:inline-flex" />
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
            className="fixed inset-0 z-40 flex flex-col bg-bg-deep/95 backdrop-blur-md px-6 pb-10 pt-28 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ul className="flex flex-col gap-3">
              {LINKS.map((l, i) => (
                <motion.li key={l.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.07, ease: EASE, duration: 0.6 }}>
                  <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); go(l.id); }} className="font-display-x text-[40px] font-extrabold uppercase italic leading-tight text-text">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div className="mt-auto flex flex-col gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6, ease: EASE }}>
              <StatusBadge className="self-start" />
              <p className="text-sm text-text-2">{ADDRESS}</p>
              <WaButton className="w-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
