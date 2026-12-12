import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import logo from "@/assets/logo.webp";
import { EASE } from "./primitives";

const KEY = "fg-intro-seen";
/** Seconds until the intro starts leaving; the hero waits this long before its own entrance. */
export const INTRO_HOLD = 2.1;

export function shouldShowIntro() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return sessionStorage.getItem(KEY) !== "1"; } catch { return true; }
}

export function Intro({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => setShow(false), INTRO_HOLD * 1000);
    return () => { window.clearTimeout(t); document.documentElement.style.overflow = ""; };
  }, []);

  return (
    <AnimatePresence onExitComplete={() => { document.documentElement.style.overflow = ""; onDone(); }}>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden"
          style={{ backgroundColor: "#120f0c", backgroundImage: "url(/leather.webp)", backgroundSize: "480px 480px" }}
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(210,184,151,0.16),rgba(5,5,4,0.85)_65%)]" />
          <motion.div className="relative flex flex-col items-center" exit={{ y: -60, opacity: 0, scale: 1.04 }} transition={{ duration: 0.6, ease: EASE }}>
            <div className="relative size-[min(56vw,240px)]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="introRing" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#8A7154" /><stop offset=".5" stopColor="#F3E6CF" /><stop offset="1" stopColor="#8A7154" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="48.5" fill="none" stroke="url(#introRing)" strokeWidth="0.7" strokeLinecap="round"
                  pathLength={1} strokeDasharray="1" style={{ animation: "draw 1.1s 0.1s var(--ease) both" }} />
              </svg>
              <motion.img
                src={logo}
                alt=""
                className="absolute inset-[5%] h-[90%] w-[90%] rounded-full object-cover"
                style={{ maskImage: "radial-gradient(circle, #000 62%, transparent 71%)", WebkitMaskImage: "radial-gradient(circle, #000 62%, transparent 71%)" }}
                initial={{ opacity: 0, scale: 0.85, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
              />
              <motion.span
                className="pointer-events-none absolute inset-[5%] overflow-hidden rounded-full"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
              >
                <motion.span
                  className="absolute -inset-y-1/4 w-1/3 rotate-[25deg] bg-linear-to-r from-transparent via-white/35 to-transparent mix-blend-overlay"
                  initial={{ x: "-150%" }} animate={{ x: "400%" }} transition={{ delay: 1.1, duration: 0.9, ease: "easeInOut" }}
                />
              </motion.span>
            </div>
            <motion.p
              className="font-display-x mt-8 text-[clamp(20px,5vw,28px)] font-black uppercase italic text-text"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.7, ease: EASE }}
            >
              Fábio Gomes
            </motion.p>
            <motion.p
              className="mt-1 text-[12px] font-semibold uppercase text-gold"
              initial={{ opacity: 0, letterSpacing: "1.2em" }} animate={{ opacity: 1, letterSpacing: "0.6em" }} transition={{ delay: 0.95, duration: 0.9, ease: EASE }}
            >
              Barber
            </motion.p>
            <div className="mt-7 h-px w-40 overflow-hidden bg-gold/15">
              <motion.div className="h-full origin-left bg-gold" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.5, delay: 0.4, ease: "easeInOut" }} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
