import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useMotionValue } from "framer-motion";
import { waLink } from "@/lib/fg";
import { StatusBadge, WhatsAppIcon, useIsDesktop } from "./primitives";
import { cn } from "@/lib/utils";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return (
    <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[linear-gradient(90deg,#8a7154,#d2b897_80%,#fff8ea)] shadow-[0_0_10px_rgba(239,225,200,0.8)]" />
  );
}

export function Cursor() {
  const desktop = useIsDesktop();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const [mode, setMode] = useState<"default" | "cta" | "card" | "hidden">("default");
  useEffect(() => {
    if (!desktop) return;
    const move = (e: MouseEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest?.("[data-cursor], a, button, iframe") as HTMLElement | null;
      if (!t) setMode("default");
      else if (t.tagName === "IFRAME") setMode("hidden");
      else setMode((t.dataset.cursor as "cta" | "card") ?? "hidden");
    };
    const leave = () => setMode("hidden");
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseleave", leave);
    return () => { window.removeEventListener("mousemove", move); document.removeEventListener("mouseleave", leave); };
  }, [desktop, x, y]);
  if (!desktop) return null;
  const size = mode === "cta" ? 84 : mode === "card" ? 10 : 28;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[80] grid place-items-center rounded-full border border-gold"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
      animate={{
        width: size, height: size,
        opacity: mode === "hidden" ? 0 : 1,
        backgroundColor: mode === "card" ? "rgba(210,184,151,1)" : mode === "cta" ? "rgba(10,9,8,0.35)" : "rgba(210,184,151,0)",
      }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <AnimatePresence>
        {mode === "cta" && (
          <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-[10.5px] font-bold tracking-[0.2em] text-gold-light">
            AGENDAR
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Floating WA (desktop) + bottom bar (mobile). Show after hero, hide while final CTA is visible. */
export function StickyCta({ hide }: { hide: boolean }) {
  const desktop = useMediaLg();
  const [pastHero, setPastHero] = useState(false);
  const { scrollY } = useScroll();
  useEffect(() => scrollY.on("change", (v) => setPastHero(v > window.innerHeight * 0.85)), [scrollY]);
  const show = pastHero && !hide;

  if (desktop) {
    return (
      <AnimatePresence>
        {show && (
          <motion.a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Agendar no WhatsApp"
            data-cursor="cta"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="group fixed bottom-7 right-7 z-50 flex h-[60px] min-w-[60px] items-center justify-center gap-0 overflow-hidden rounded-full px-[18px] text-ink shadow-[0_10px_40px_-8px_rgba(0,0,0,0.7)] transition-[gap,padding] duration-300 hover:gap-2.5 hover:px-6"
            style={{ background: "var(--gradient-gold)", animation: "pulse-ring 8s ease-out infinite" }}
          >
            <WhatsAppIcon className="size-6" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap text-[15px] font-bold transition-[max-width] duration-300 group-hover:max-w-[100px]">Agendar</span>
          </motion.a>
        )}
      </AnimatePresence>
    );
  }
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          exit={{ y: "110%" }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="sticky-cta glass fixed inset-x-0 bottom-0 z-50 border-t border-line px-4 pt-3"
          style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <StatusBadge compact className="shrink-0 !px-2.5 !text-[11px]" />
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className={cn("btn-gold h-12 flex-1 whitespace-nowrap px-4 text-[14.5px]")} aria-label="Agendar no WhatsApp">
              <WhatsAppIcon />
              Agendar agora
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function useMediaLg() {
  const [m, setM] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const u = () => setM(mq.matches);
    mq.addEventListener("change", u);
    return () => mq.removeEventListener("change", u);
  }, []);
  return m;
}

export function Toast({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 10, x: "-50%" }}
          className="glass fixed bottom-28 left-1/2 z-[75] rounded-full border border-line-strong px-5 py-3 text-[14px] font-semibold text-gold-light md:bottom-10"
        >
          Endereço copiado ✓
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useToast() {
  const [show, setShow] = useState(false);
  const t = useRef<number>();
  const fire = () => { setShow(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setShow(false), 2200); };
  return { show, fire };
}
