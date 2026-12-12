import { useEffect, useRef, useState } from "react";
import { animate, type MotionValue, motion, useInView, useMotionValueEvent, useScroll, useTransform, useVelocity, useSpring, useAnimationFrame, useMotionValue } from "framer-motion";
import { SERVICE_GROUPS, serviceMsg, waLink, type Service } from "@/lib/fg";
import { EASE, Eyebrow, FadeLines, Gold, GuardIcon, Magnetic, Pole, ScissorsIcon, Reveal, RevealHeading, WaButton, spotHandlers, useIsDesktop, useMedia } from "./primitives";
import { cn } from "@/lib/utils";
import { scrollToEl } from "@/lib/scroll";

/* ───────────── Marquee ───────────── */
const WORDS = ["Disfarçado", "Degradê", "Barba", "Corte na tesoura", "Risco", "Sobrancelha", "Pigmentação", "Platinado", "Luzes", "Selagem", "Kids"];

function MarqueeRow({ reverse = false, outline = false }: { reverse?: boolean; outline?: boolean }) {
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const factor = useTransform(vel, [-2000, 0, 2000], [3, 1, 3], { clamp: false });
  const [paused, setPaused] = useState(false);
  useAnimationFrame((_, delta) => {
    if (reduce || paused) return;
    const dir = reverse ? 1 : -1;
    let v = base.get() + dir * 0.0022 * delta * Math.min(Math.abs(factor.get()), 4);
    if (v <= -50) v += 50;
    if (v >= 0) v -= 50;
    base.set(v);
  });
  const x = useTransform(base, (v) => `${v}%`);
  const content = WORDS.map((w) => `${w} ✦ `).join("");
  return (
    <div className="overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <motion.div style={{ x }} className="flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <span key={k} aria-hidden={k === 1} className={cn("font-display-x pr-4 text-[clamp(36px,6vw,72px)] font-black uppercase italic leading-[1.1]", outline ? "text-outline" : "text-text")}>
            {content}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquee() {
  return (
    <section aria-label="Serviços em destaque" className="relative border-y border-line bg-bg-deep/75 py-8 md:py-10">
      <MarqueeRow />
      <MarqueeRow reverse outline />
      <Pole className="mx-auto mt-8 max-w-5xl px-6" />
    </section>
  );
}

/* ───────────── Facts ───────────── */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.2, ease: "easeOut", onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export function Facts() {
  const items = [
    { big: <Counter to={10} suffix="+" />, label: "anos de experiência" },
    { big: <Counter to={6} />, label: "dias por semana" },
    { big: <Counter to={12} suffix="h" />, label: "por dia, das 8h às 20h" },
    { big: <Counter to={1} />, label: "barbeiro: o Fábio te atende do início ao fim" },
  ];
  return (
    <section aria-label="Fatos" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-2 gap-y-12 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {items.map((it, i) => (
          <Reveal key={i} delay={i * 0.12} className="px-3 text-center lg:px-8">
            <div className="font-display-x text-gold text-[clamp(48px,6.5vw,88px)] font-black italic leading-none">{it.big}</div>
            <p className="mx-auto mt-3 max-w-[22ch] text-[14px] leading-snug text-text-2 md:text-[15px]">{it.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── Diferenciais ───────────── */
const DIFS = [
  { t: "Acabamento impecável", d: "Transição limpa, contorno alinhado e pezinho revisado até ficar perfeito. Aqui não sai degradê manchado." },
  { t: "Atendimento fora do comum", d: "Sem pressa e sem corte no automático. O Fábio escuta o que você quer e só te libera quando tá do jeito certo." },
  { t: "Ambiente familiar", d: "Lugar simples, resenha boa e espaço pra criança. Pode trazer o filho, o pai, a família toda." },
];

function DifItem({ i, t, d, sticky }: { i: number; t: string; d: string; sticky: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const on = !sticky || active;
  return (
    <motion.div
      ref={ref}
      initial={sticky ? false : { opacity: 0, y: 24 }}
      whileInView={sticky ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={cn("flex flex-col justify-center transition-opacity duration-500 lg:min-h-[62vh]", sticky && !on && "opacity-40")}
    >
      <span className={cn("font-display-x text-[clamp(72px,10vw,150px)] font-black italic leading-none transition-all duration-500", on ? "text-gold" : "text-outline")}>
        0{i + 1}
      </span>
      <h3 className={cn("font-display-x mt-4 text-[clamp(24px,2.6vw,36px)] font-bold uppercase leading-tight transition-colors duration-500", on ? "text-text" : "text-text-3")}>{t}</h3>
      <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-text-2 md:text-[17px]">{d}</p>
    </motion.div>
  );
}

export function Diferenciais() {
  const desktop = useMedia("(min-width: 1024px)");
  return (
    <section aria-labelledby="dif-title" className="relative overflow-hidden py-24 md:py-32">
      <FadeLines className="opacity-60" opacity={0.08} />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[28vh]">
            <Eyebrow>Por que o bairro volta</Eyebrow>
            <div id="dif-title">
              <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98] tracking-[-0.015em]" lines={["Capricho", <span key="g">em <Gold>tudo.</Gold></span>, "Do pezinho", "à resenha."]} />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-14 lg:col-span-6 lg:col-start-7 lg:gap-0">
          {DIFS.map((x, i) => <DifItem key={x.t} i={i} {...x} sticky={desktop} />)}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Disfarçado ───────────── */
const RULER: Array<{ label: string; teeth: number | null }> = [
  { label: "0", teeth: 0 },
  { label: "0,5", teeth: 2 },
  { label: "1", teeth: 4 },
  { label: "1,5", teeth: 6 },
  { label: "2", teeth: 8 },
  { label: "3", teeth: 11 },
  { label: "Tesoura", teeth: null },
];

function DisfarcadoWord({ progress }: { progress: MotionValue<number> }) {
  // progress 0..1 → the solid part of the word rises from the bottom to the top, like a fade being cut
  const mask = useTransform(progress, (p) => {
    const edge = p * 100; // "to top": 0% is the bottom of the word
    return `linear-gradient(to top, #000 0%, #000 ${edge}%, transparent ${Math.min(edge + 30, 130)}%)`;
  });
  return (
    <motion.h2
      aria-label="Disfarçado"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className="font-display-x text-gold select-none whitespace-nowrap pr-[0.08em] text-[10.4vw] font-black uppercase italic leading-[0.9] tracking-[-0.02em] lg:text-[clamp(46px,8.4vw,140px)]"
    >
      Disfarçado
    </motion.h2>
  );
}

function Ruler({ progress, vertical }: { progress: MotionValue<number>; vertical: boolean }) {
  const [p, setP] = useState(0);
  useMotionValueEvent(progress, "change", setP);
  return (
    <ol className={cn("flex text-[12px] font-semibold tracking-[0.12em]", vertical ? "flex-col-reverse gap-3 border-l border-line pl-4" : "justify-between border-t border-line pt-4")} aria-label="Escala de pentes da máquina, do zero à tesoura">
      {RULER.map((r, i) => {
        const lit = p >= (i + 0.5) / RULER.length;
        const icon = r.teeth === null ? <ScissorsIcon className={vertical ? "h-7 w-6" : "h-6 w-5"} /> : <GuardIcon teeth={r.teeth} className={vertical ? "h-7 w-6" : "h-6 w-5"} />;
        return (
          <li key={r.label} className={cn("relative flex items-center uppercase transition-colors duration-300", vertical ? "gap-3" : "flex-col gap-1.5", lit ? "text-gold" : "text-text-3")}>
            {vertical && <span className={cn("absolute -left-[19px] top-1/2 h-px w-2.5 -translate-y-1/2 transition-colors", lit ? "bg-gold" : "bg-line-strong")} />}
            {icon}
            <span className={cn(!vertical && r.label === "Tesoura" && "text-[9.5px] tracking-[0.08em]")}>{r.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Disfarcado() {
  const desktop = useIsDesktop();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useMotionValue(0);
  const inViewRef = useRef<HTMLDivElement>(null);
  const inView = useInView(inViewRef, { once: true, amount: 0.5 });

  useMotionValueEvent(scrollYProgress, "change", (v) => { if (desktop) p.set(Math.min(1, v / 0.75)); });
  useEffect(() => {
    if (desktop || !inView) return;
    const c = animate(p, 1, { duration: 1.4, ease: EASE });
    return () => c.stop();
  }, [desktop, inView, p]);
  const textOpacity = useTransform(p, [0.7, 1], [0, 1]);
  const textY = useTransform(p, [0.7, 1], [30, 0]);

  const body = (
    <>
      <Eyebrow>A assinatura da casa</Eyebrow>
      <div className={cn("mt-6 grid items-center gap-8", desktop && "grid-cols-[1fr_auto] gap-14")}>
        <div ref={inViewRef} className="min-w-0"><DisfarcadoWord progress={p} /></div>
        <Ruler progress={p} vertical={desktop} />
      </div>
      <motion.div style={desktop ? { opacity: textOpacity, y: textY } : undefined} className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <p className="max-w-[54ch] text-[16px] leading-relaxed text-text-2 md:text-[18px]">
          Disfarçado é o que o Fábio faz de olho fechado. Transição sem marca, sem degrau, do pente zero ao topo. É o corte que mais sai da cadeira, e o que mais faz cliente voltar.
        </p>
        <Magnetic><WaButton msg={serviceMsg("Disfarçado")} label="Quero um disfarçado" /></Magnetic>
      </motion.div>
    </>
  );

  return (
    <section ref={ref} aria-label="Disfarçado, a especialidade" className={cn("relative bg-bg-deep/70", desktop ? "h-[260vh]" : "py-24")}>
      <div className={cn("overflow-hidden", desktop && "sticky top-0 flex h-[100svh] items-center")}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(210,184,151,0.1),transparent_60%)]" aria-hidden="true" />
        <FadeLines opacity={0.1} />
        <div className="relative mx-auto w-full max-w-7xl px-5 md:px-8">{body}</div>
      </div>
    </section>
  );
}

/* ───────────── Serviços ───────────── */
function ServiceCard({ s, className }: { s: Service; className?: string }) {
  const desktop = useIsDesktop();
  return (
    <motion.a
      href={waLink(serviceMsg(s.name))}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="card"
      {...(desktop ? spotHandlers() : {})}
      variants={{ hidden: { opacity: 0, y: 20, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } } }}
      className={cn(
        "spot group relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-[14px] border border-line bg-surface p-6 transition-[border-color,transform,background-color] duration-300 hover:-translate-y-1 hover:border-line-strong hover:bg-surface-2",
        s.feature && "min-h-[300px] lg:min-h-[100%] p-8",
        className,
      )}
    >
      {s.feature && <FadeLines opacity={0.25} moving={desktop} />}
      <div className="relative">
        {s.badge && (
          <span className="mb-4 inline-block rounded-[4px] border border-line-strong px-2.5 py-1 text-[10.5px] font-bold tracking-[0.22em] text-gold">{s.badge}</span>
        )}
        <h4 className={cn("font-display-x font-bold leading-tight text-text", s.feature ? "text-[clamp(32px,3.6vw,52px)] font-black uppercase italic" : "text-[21px]")}>{s.name}</h4>
        <p className={cn("mt-2 leading-relaxed text-text-2", s.feature ? "max-w-[34ch] text-[17px]" : "text-[15px]")}>{s.desc}</p>
      </div>
      <span className="relative mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-gold">
        Agendar este <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </span>
    </motion.a>
  );
}

export function Servicos() {
  const desktop = useMedia("(min-width: 1024px)");
  const [active, setActive] = useState(SERVICE_GROUPS[0].id);
  // While a chip-triggered scroll is running, ignore the "group in view" updates it causes.
  const lockUntil = useRef(0);
  const jump = (id: string) => {
    setActive(id);
    lockUntil.current = Date.now() + 1500;
    scrollToEl(document.getElementById(`grp-${id}`), -136);
  };
  const seen = (id: string) => { if (Date.now() > lockUntil.current) setActive(id); };
  return (
    <section id="servicos" aria-labelledby="serv-title" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow>Serviços</Eyebrow>
            <div id="serv-title">
              <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Do clássico à química.", <Gold key="g">Tudo na régua.</Gold>]} />
            </div>
          </div>
          <Reveal className="lg:col-span-4">
            <p className="text-[15px] leading-relaxed text-text-2">Preço justo, na média do bairro. Escolha o serviço e o Fábio te passa o valor no WhatsApp.</p>
          </Reveal>
        </div>

        {!desktop && (
          <div className="sticky top-[72px] z-20 -mx-5 mt-10 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur-md">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {SERVICE_GROUPS.map((g) => (
                <button key={g.id} type="button" onClick={() => jump(g.id)} className={cn("relative h-10 shrink-0 rounded-full px-5 text-[14px] font-semibold transition-colors", active === g.id ? "text-ink" : "text-text-2")}>
                  {active === g.id && <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{g.chip}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-14 md:mt-16">
          {SERVICE_GROUPS.map((g) => (
            <motion.div
              key={g.id}
              id={`grp-${g.id}`}
              className="scroll-mt-36"
              viewport={{ margin: "-40% 0px -55% 0px" }}
              onViewportEnter={() => seen(g.id)}
            >
              <p className="eyebrow mb-5 flex items-center gap-4">
                {g.label} <span className="h-px flex-1 bg-line" />
              </p>
              {desktop ? (
                <motion.div
                  className={cn("grid auto-rows-[minmax(170px,auto)] gap-4", g.cols)}
                  initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}
                  transition={{ staggerChildren: 0.06 }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
                >
                  {g.items.map((s) => <ServiceCard key={s.name} s={s} className={s.span} />)}
                </motion.div>
              ) : (
                <motion.div
                  className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2"
                  initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
                >
                  {g.items.map((s) => <ServiceCard key={s.name} s={s} className={cn("shrink-0 snap-start", g.items.length === 1 ? "w-full" : s.feature ? "w-[86%]" : "w-[78%]")} />)}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
