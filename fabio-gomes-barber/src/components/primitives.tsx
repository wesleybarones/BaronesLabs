import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { getStatus, waLink, type ShopStatus } from "@/lib/fg";
import { cn } from "@/lib/utils";

export const EASE = [0.22, 1, 0.36, 1] as const;

export function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const u = () => setM(mq.matches);
    u();
    mq.addEventListener("change", u);
    return () => mq.removeEventListener("change", u);
  }, [q]);
  return m;
}

/** Desktop with a fine pointer and no reduced-motion preference: enables heavy effects. */
export function useIsDesktop() {
  const d = useMedia("(min-width: 1024px) and (pointer: fine)");
  const rm = useMedia("(prefers-reduced-motion: reduce)");
  return d && !rm;
}

export function useStatus() {
  const [s, setS] = useState<ShopStatus>(() => getStatus(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setS(getStatus(new Date())), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return s;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}

export const Gold = ({ children }: { children: ReactNode }) => <span className="text-gold pr-[0.08em]">{children}</span>;

export function RevealHeading({ lines, className, as = "h2" }: { lines: ReactNode[]; className?: string; as?: "h1" | "h2" }) {
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  // Trigger on the heading itself: the inner spans start clipped (outside their overflow box),
  // so an IntersectionObserver on them would never fire.
  return (
    <Tag
      className={cn("font-display-x font-extrabold uppercase", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
    >
      {lines.map((l, i) => (
        <span key={i} className="-mt-[0.16em] block overflow-hidden pb-[0.08em] pr-[0.1em] pt-[0.16em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.8, ease: EASE } } }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({ children, className, delay = 0, y = 24 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("wa-icon size-5 shrink-0", className)} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.770-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.020-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.68 2.77a9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.67 5.8.67 12.07c0 2 .52 3.96 1.52 5.69L.57 23.7l6.08-1.6a11.33 11.33 0 0 0 5.4 1.38h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.040-1.18-5.9-3.33-8.05" />
    </svg>
  );
}

export function Magnetic({ children, className, strength = 10 }: { children: ReactNode; className?: string; strength?: number }) {
  const desktop = useIsDesktop();
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  useEffect(() => {
    if (!desktop) return;
    const onMove = (e: globalThis.MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const reach = Math.max(r.width, r.height) / 2 + 80;
      if (Math.hypot(dx, dy) < reach) { x.set((dx / reach) * strength); y.set((dy / reach) * strength); }
      else { x.set(0); y.set(0); }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [desktop, strength, x, y]);
  return <motion.div ref={ref} style={{ x, y }} className={cn("inline-block", className)}>{children}</motion.div>;
}

export function WaButton({ msg, label = "Agendar no WhatsApp", className, size = "md" }: { msg?: string; label?: string; className?: string; size?: "md" | "lg" }) {
  return (
    <a
      href={waLink(msg)}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="cta"
      className={cn("btn-gold", size === "lg" ? "h-16 px-9 text-base" : "h-14 px-7 text-[15px]", className)}
    >
      <WhatsAppIcon />
      {label}
    </a>
  );
}

export function StatusBadge({ compact = false, className }: { compact?: boolean; className?: string }) {
  const s = useStatus();
  const color = s.tone === "open" ? "bg-success text-success" : s.tone === "closing" ? "bg-gold text-gold" : "bg-closed text-closed";
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line bg-surface text-text",
        compact ? "h-8 px-3 text-[12px]" : "h-9 px-4 text-[13px]",
        "font-semibold whitespace-nowrap",
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", color)} style={s.open ? { animation: "pulse-dot 1.6s ease-out infinite" } : undefined} />
      <span>{compact ? s.short : s.label}</span>
    </span>
  );
}

export function Pole({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center", className)} aria-hidden="true">
      <span className="h-[11px] w-4 rounded-l-sm" style={{ background: "var(--gradient-chrome)" }} />
      <div className="pole flex-1" />
      <span className="h-[11px] w-4 rounded-r-sm" style={{ background: "var(--gradient-chrome)" }} />
    </div>
  );
}

export function Razor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 20" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 12 L34 6 L40 9 L36 13 Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M38 10 Q48 12 60 16" strokeLinecap="round" />
      <circle cx="37" cy="9.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Lâmina: gold hairline that draws itself with a razor in the middle. */
export function Blade({ className }: { className?: string }) {
  return (
    <div className={cn("mx-auto flex max-w-6xl items-center gap-4 px-6 text-gold", className)} aria-hidden="true">
      <motion.span className="h-px flex-1 origin-left bg-gold/50" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }} />
      <motion.span initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.6, duration: 0.5 }}>
        <Razor className="h-5 w-16" />
      </motion.span>
      <motion.span className="h-px flex-1 origin-left bg-gold/50" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.5 }} />
    </div>
  );
}

/** Degradê texture: horizontal lines dense at the bottom, sparse at the top. */
export function FadeLines({ className, lines = 46, opacity = 0.18, moving = false }: { className?: string; lines?: number; opacity?: number; moving?: boolean }) {
  const ys: number[] = [];
  for (let i = 0; i < lines; i++) ys.push(100 - Math.pow(i / (lines - 1), 1.9) * 100);
  return (
    <svg
      className={cn("pointer-events-none absolute inset-0 h-full w-full text-gold", className)}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={moving ? { animation: "lines-move 3s ease-in-out infinite alternate" } : undefined}
    >
      {ys.map((y, i) => (
        <line key={i} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeWidth="0.35" vectorEffect="non-scaling-stroke" strokeOpacity={opacity * (1 - i / lines) + 0.02} />
      ))}
    </svg>
  );
}

export function Monogram({ className }: { className?: string }) {
  return <span className={cn("font-display-x font-black italic tracking-tight text-gold pr-[0.06em]", className)}>FG</span>;
}

/** Photo slot: shows a branded placeholder until `image` is provided. */
export function PhotoFrame({ label, ratio = "4/5", image, alt, className, shimmerDelay = 0 }: { label: string; ratio?: "4/5" | "1/1"; image?: string; alt?: string; className?: string; shimmerDelay?: number }) {
  return (
    <figure
      className={cn("group relative overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-deep)]", className)}
      style={{ aspectRatio: ratio }}
      aria-label={image ? alt : "Foto em breve"}
      role={image ? undefined : "img"}
    >
      {image ? (
        <>
          <img src={image} alt={alt ?? label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bg/90 to-transparent p-4 pt-16 font-display-x text-lg font-bold">{label}</figcaption>
        </>
      ) : (
        <>
          <FadeLines opacity={0.22} />
          <div className="absolute inset-0 grid place-items-center">
            <Monogram className="text-7xl opacity-20" />
          </div>
          <span className="absolute left-3 top-3 rounded-[4px] border border-line bg-bg/70 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.2em] text-gold">
            FOTO EM BREVE · {label}
          </span>
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-gold-light/10 to-transparent" style={{ animation: `shimmer 5s ${shimmerDelay}s infinite` }} />
        </>
      )}
    </figure>
  );
}

/** Spot of light that follows the cursor inside an element. */
export function spotHandlers() {
  return {
    onMouseMove: (e: MouseEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
      e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
    },
  };
}

/** Clipper guard ("pente da máquina") seen from the side: teeth get longer with the guard number. */
export function GuardIcon({ teeth, className }: { teeth: number; className?: string }) {
  const xs = [5, 8.5, 12, 15.5, 19];
  return (
    <svg viewBox="0 0 24 26" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="3" y="2.5" width="18" height="4.5" rx="1.6" fill="currentColor" fillOpacity="0.18" />
      {teeth === 0 ? (
        // no guard: just the clipper blade
        <path d="M4 9.5h16M5 9.5v1.6M8.5 9.5v1.6M12 9.5v1.6M15.5 9.5v1.6M19 9.5v1.6" />
      ) : (
        <>
          {xs.map((x) => <path key={x} d={`M${x} 7v${teeth}`} />)}
          <path d={`M3.5 7 Q3 ${7 + teeth} 5 ${7 + teeth}`} strokeOpacity="0.6" />
        </>
      )}
    </svg>
  );
}

export function ScissorsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 26" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="6.5" cy="19.5" r="3" />
      <circle cx="17.5" cy="19.5" r="3" />
      <path d="M8.6 17.4 18 3M15.4 17.4 6 3" />
    </svg>
  );
}
