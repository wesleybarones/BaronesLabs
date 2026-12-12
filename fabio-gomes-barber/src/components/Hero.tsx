import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import logo from "@/assets/logo.webp";
import { EASE, Gold, Magnetic, StatusBadge, WaButton, useIsDesktop } from "./primitives";
import { scrollToId } from "@/lib/scroll";

function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const size = () => { c.width = c.offsetWidth * dpr; c.height = c.offsetHeight * dpr; };
    size();
    const ps = Array.from({ length: 40 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.3,
      vy: -(Math.random() * 0.00025 + 0.00008), vx: (Math.random() - 0.5) * 0.0001, a: Math.random() * 0.5 + 0.2,
    }));
    const tick = () => {
      if (visible) {
        ctx.clearRect(0, 0, c.width, c.height);
        for (const p of ps) {
          p.y += p.vy; p.x += p.vx;
          if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
          ctx.beginPath();
          ctx.arc(p.x * c.width, p.y * c.height, p.r * dpr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(239,225,200,${p.a})`;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}

const RING = "ESTILO • CONFIANÇA • ATITUDE • ESTILO • CONFIANÇA • ATITUDE • ";

export function Hero({ delay: D = 0 }: { delay?: number }) {
  const desktop = useIsDesktop();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, desktop ? -120 : 0]);
  const logoY = useTransform(scrollYProgress, [0, 1], [0, desktop ? -40 : 0]);
  const logoScale = useTransform(scrollYProgress, [0, 1], [1, desktop ? 0.9 : 1]);
  const bigY = useTransform(scrollYProgress, [0, 1], [0, desktop ? 140 : 0]);

  // cursor spot + tilt
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.35);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const spot = useTransform([sx, sy], ([x, y]) => `radial-gradient(700px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(210,184,151,0.16), transparent 60%)`);
  const rotX = useTransform(sy, [0, 1], [6, -6]);
  const rotY = useTransform(sx, [0, 1], [-6, 6]);
  const gloss = useTransform(sx, (x) => `radial-gradient(circle at ${70 - x * 40}% 30%, rgba(255,240,210,0.25), transparent 45%)`);

  return (
    <section
      id="topo"
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-20 pb-16 lg:pt-28 lg:pb-28"
      onMouseMove={(e) => {
        if (!desktop) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
    >
      {/* background */}
      <motion.div className="absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: D }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,255,255,0.03),transparent_50%),radial-gradient(ellipse_at_85%_40%,rgba(210,184,151,0.08),transparent_55%)]" />
        <motion.div className="absolute inset-0" style={{ backgroundImage: desktop ? spot : "radial-gradient(500px circle at 50% 30%, rgba(210,184,151,0.14), transparent 60%)" }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,5,4,0.55)_100%)]" />
        {desktop && <Particles />}
      </motion.div>

      <motion.span
        aria-hidden="true"
        style={{ y: bigY }}
        className="text-outline font-display-x pointer-events-none absolute -right-[6vw] top-1/2 -z-10 -translate-y-1/2 select-none text-[48vw] font-black italic leading-none opacity-[0.09] lg:text-[34vw]"
      >
        FG
      </motion.span>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-7 px-5 md:px-8 lg:grid-cols-12 lg:gap-6">
        {/* visual */}
        <motion.div style={{ y: logoY, scale: logoScale }} className="relative order-1 mx-auto w-[50%] max-w-[230px] sm:w-[60%] sm:max-w-[340px] lg:order-2 lg:col-span-4 lg:col-start-9 lg:w-full lg:max-w-[440px]">
          <motion.div style={desktop ? { rotateX: rotX, rotateY: rotY, transformPerspective: 1000 } : undefined} className="relative aspect-square">
            {/* rotating ring */}
            <svg viewBox="0 0 400 400" className="absolute -inset-[9%] h-[118%] w-[118%] text-gold/60" aria-hidden="true" style={{ animation: `spin-slow ${desktop ? 40 : 60}s linear infinite` }}>
              <defs>
                <path id="ring" d="M200,200 m-182,0 a182,182 0 1,1 364,0 a182,182 0 1,1 -364,0" />
              </defs>
              <text fill="currentColor" fontSize="12.5" fontWeight="600" letterSpacing="4.6" fontFamily="Manrope, sans-serif">
                <textPath href="#ring">{RING}</textPath>
              </text>
            </svg>
            {/* halo */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle
                cx="50" cy="50" r="48.5" fill="none" stroke="url(#halo)" strokeWidth="0.35"
                pathLength={1} strokeDasharray="1" style={{ animation: `draw 0.9s ${D + 0.2}s var(--ease) both` }}
              />
              <defs>
                <linearGradient id="halo" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8A7154" /><stop offset=".5" stopColor="#F3E6CF" /><stop offset="1" stopColor="#8A7154" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(210,184,151,0.16),transparent_70%)] blur-2xl" aria-hidden="true" />
            <motion.div
              className="absolute inset-[3%] overflow-hidden rounded-full"
              initial={{ opacity: 0, scale: 0.92, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ delay: D + 0.2, duration: 0.9, ease: EASE }}
            >
              <img
                src={logo}
                alt="Logo Fábio Gomes Barber: monograma FG dourado, barbeiro coroado e postes de barbearia"
                width={900}
                height={900}
                fetchPriority="high"
                className="h-full w-full object-cover"
                style={{ maskImage: "radial-gradient(circle, #000 62%, transparent 72%)", WebkitMaskImage: "radial-gradient(circle, #000 62%, transparent 72%)" }}
              />
              {/* light sweep */}
              <span className="pointer-events-none absolute -inset-y-1/4 left-0 w-1/4 bg-linear-to-r from-transparent via-white/25 to-transparent mix-blend-overlay" style={{ animation: `sweep 7s ${D + 1.4}s var(--ease) infinite` }} />
              {desktop && <motion.span className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: gloss }} />}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* text */}
        <motion.div style={{ y: textY }} className="relative order-2 text-center lg:order-1 lg:col-span-8 lg:text-left">
          <motion.p
            className="eyebrow mb-4 lg:mb-6"
            initial={{ opacity: 0, letterSpacing: "0.6em" }}
            animate={{ opacity: 1, letterSpacing: "0.35em" }}
            transition={{ delay: D + 0.4, duration: 0.9, ease: EASE }}
          >
            Barbearia do FG · Esperança, Itaboraí
          </motion.p>
          <h1 className="font-display-x text-[clamp(32px,4.7vw,70px)] font-black uppercase italic leading-[0.92] tracking-[-0.02em]">
            {["Mais de 10 anos", "deixando o bairro", <Gold key="g">na régua.</Gold>].map((l, i) => (
              <span key={i} className="-mt-[0.16em] block overflow-hidden pb-[0.08em] pr-[0.12em] pt-[0.16em]">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ delay: D + 0.5 + i * 0.09, duration: 0.9, ease: EASE }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="mx-auto mt-4 max-w-[52ch] text-[15.5px] lg:mt-6 leading-relaxed text-text-2 md:text-[18px] lg:mx-0"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + 0.9, duration: 0.8, ease: EASE }}
          >
            Disfarçado no capricho, barba alinhada e um atendimento que faz você voltar. Aqui quem te atende é o Fábio, do começo ao fim.
          </motion.p>
          <motion.div
            className="mt-6 flex flex-col items-center gap-4 lg:mt-8 lg:items-start lg:gap-5"
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: D + 1.1, duration: 0.6, ease: EASE }}
          >
            <StatusBadge />
            <div className="flex w-full flex-col items-center gap-5 sm:w-auto sm:flex-row">
              <Magnetic className="w-full sm:w-auto">
                <WaButton className="w-full sm:w-auto" />
              </Magnetic>
              <a href="#servicos" onClick={(e) => { e.preventDefault(); scrollToId("servicos"); }} className="link-u text-[15px] font-semibold text-gold-light">
                Ver serviços <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="text-[13.5px] text-text-3">Seg a sáb · 8h às 20h · Pix, débito e crédito · Corte infantil</p>
          </motion.div>
        </motion.div>
      </div>

      {/* scroll indicator */}
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex" aria-hidden="true">
        <span className="relative h-12 w-px overflow-hidden bg-gold/20">
          <span className="absolute left-1/2 top-0 size-1 -translate-x-1/2 rounded-full bg-gold" style={{ animation: "drop 1.8s ease-in infinite" }} />
        </span>
        <span className="text-[11px] tracking-[0.3em] text-text-3">ROLE</span>
      </div>
    </section>
  );
}
