import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import logo from "@/assets/logo.webp";
import { ADDRESS, HOURS, INSTAGRAM, MSG, WA_DISPLAY, directionsLink, mapsEmbed, spClock, waLink, wazeLink } from "@/lib/fg";
import { EASE, Eyebrow, FadeLines, Gold, Magnetic, Monogram, PhotoFrame, Pole, Reveal, RevealHeading, StatusBadge, WaButton, useIsDesktop, useMedia } from "./primitives";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/lib/scroll";

/* ───────────── Como agendar ───────────── */
const STEPS = [
  { t: "Escolhe o serviço", d: "Dá uma olhada no que você quer fazer." },
  { t: "Chama no WhatsApp", d: "A mensagem já vai pronta, é só enviar." },
  { t: "Senta na cadeira", d: "O resto é com o Fábio. Você sai na régua." },
];

export function ComoAgendar() {
  const desktop = useMedia("(min-width: 768px)");
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [p, setP] = useState(0);
  useEffect(() => line.on("change", (v) => { if (desktop) setP(v); }), [line, desktop]);

  // mobile: horizontal swipe, progress follows the carousel
  const track = useRef<HTMLOListElement>(null);
  const [hp, setHp] = useState(0);
  const onTrackScroll = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setHp(max > 0 ? t.scrollLeft / max : 0);
  };
  const progress = desktop ? p : hp;
  const goTo = (i: number) => {
    const t = track.current;
    const card = t?.children[i] as HTMLElement | undefined;
    if (t && card) t.scrollTo({ left: card.offsetLeft - t.offsetLeft - 20, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="como-title" className="relative border-y border-line bg-bg-deep/70 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="text-center">
          <Eyebrow>Como agendar</Eyebrow>
          <div id="como-title">
            <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Três passos.", <Gold key="g">Sem enrolação.</Gold>]} />
          </div>
        </div>
        <div ref={ref} className="relative mt-14 md:mt-20">
          {desktop ? (
            <div className="absolute left-[16.66%] right-[16.66%] top-7 h-px bg-line" aria-hidden="true">
              <motion.div className="h-full origin-left bg-gold" style={{ scaleX: line }} />
            </div>
          ) : (
            <div className="mb-6 flex items-center gap-3" aria-hidden="true">
              <div className="h-px flex-1 bg-line">
                <div className="h-full origin-left bg-gold transition-transform duration-150" style={{ transform: `scaleX(${0.18 + hp * 0.82})` }} />
              </div>
              <span className="text-[12px] font-semibold tracking-[0.2em] text-text-3">ARRASTE →</span>
            </div>
          )}
          <ol
            ref={track}
            onScroll={desktop ? undefined : onTrackScroll}
            className={cn(desktop ? "grid grid-cols-3 gap-8" : "no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2")}
          >
            {STEPS.map((s, i) => {
              const lit = progress >= i / 2 - 0.02;
              return (
                <li
                  key={s.t}
                  onClick={desktop ? undefined : () => goTo(i)}
                  className={cn(
                    "relative flex flex-col",
                    desktop ? "items-center text-center" : "w-[78%] shrink-0 snap-start rounded-[14px] border border-line bg-surface/80 p-6",
                    !desktop && lit && "border-line-strong",
                  )}
                >
                  <span className={cn("font-display-x relative z-10 grid size-14 shrink-0 place-items-center rounded-full border text-[20px] font-black italic transition-all duration-500", lit ? "border-gold bg-gold text-ink shadow-[0_0_30px_rgba(210,184,151,0.35)]" : "border-line-strong bg-bg-deep text-text-3")}>
                    {i + 1}
                  </span>
                  <h3 className="font-display-x mt-6 text-[22px] font-bold uppercase leading-tight">{s.t}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-text-2">{s.d}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <Reveal className="mt-14 flex justify-center md:mt-16">
          <Magnetic><WaButton /></Magnetic>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Galeria ───────────── */
const FRAMES: Array<{ label: string; ratio: "4/5" | "1/1" }> = [
  { label: "DISFARÇADO", ratio: "4/5" },
  { label: "BARBA", ratio: "1/1" },
  { label: "RISCO", ratio: "4/5" },
  { label: "KIDS", ratio: "1/1" },
  { label: "PLATINADO", ratio: "4/5" },
  { label: "COMBO", ratio: "1/1" },
];

function IgButton() {
  return (
    <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-line h-12 px-6 text-[14.5px]">
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
      Ver no Instagram @barbeariadofg
    </a>
  );
}

export function Galeria() {
  const desktop = useIsDesktop();
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);
  const yA = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const yB = useTransform(scrollYProgress, [0, 1], [30, -30]);
  useEffect(() => {
    const m = () => { const t = trackRef.current; if (t) setDist(Math.max(0, t.scrollWidth - window.innerWidth + 64)); };
    m();
    window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, [desktop]);

  const header = (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 md:px-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <Eyebrow>Na régua</Eyebrow>
        <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Os cortes do Fábio", <Gold key="g">vêm aí.</Gold>]} />
      </div>
      <Reveal className="flex flex-col items-start gap-5 lg:col-span-5">
        <p className="text-[15.5px] leading-relaxed text-text-2">Estamos montando a vitrine. Enquanto isso, acompanha o trabalho no Instagram.</p>
        <IgButton />
      </Reveal>
    </div>
  );

  if (!desktop) {
    return (
      <section aria-label="Galeria de cortes" className="py-24">
        {header}
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5">
          {FRAMES.map((f, i) => (
            <PhotoFrame key={f.label} label={f.label} ratio={f.ratio} shimmerDelay={i * 0.6} className="w-[72%] shrink-0 snap-start self-center sm:w-[44%]" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} aria-label="Galeria de cortes" className="relative h-[240vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-12 overflow-hidden pt-16">
        {header}
        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-center gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-8">
          {FRAMES.map((f, i) => (
            <motion.div key={f.label} style={{ y: i % 2 ? yB : yA }}>
              <PhotoFrame label={f.label} ratio={f.ratio} shimmerDelay={i * 0.6} className={f.ratio === "4/5" ? "h-[40vh]" : "h-[31vh]"} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────── O Fábio ───────────── */
export function Fabio() {
  const desktop = useIsDesktop();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [desktop ? 40 : 0, desktop ? -40 : 0]);
  return (
    <section id="fabio" ref={ref} aria-labelledby="fabio-title" className="relative py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-12 lg:gap-16">
        <motion.div style={{ y }} className="lg:col-span-5">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            <motion.div variants={{ hidden: { clipPath: "inset(100% 0 0 0)" }, show: { clipPath: "inset(0% 0 0 0)", transition: { duration: 1.1, ease: EASE } } }}>
              <PhotoFrame label="O FÁBIO" ratio="4/5" />
            </motion.div>
          </motion.div>
        </motion.div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Eyebrow>Quem te atende</Eyebrow>
          <div id="fabio-title">
            <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Aqui não tem rodízio.", <Gold key="g">É o Fábio.</Gold>]} />
          </div>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-[54ch] text-[16px] leading-relaxed text-text-2 md:text-[18px]">
              Mais de 10 anos de máquina, tesoura e navalha. Na barbearia do FG o mesmo barbeiro te recebe, te escuta e finaliza o corte, com o mesmo capricho todo dia.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-text-2 md:text-[18px]">
              Lugar pequeno, resenha boa e aquele atendimento que faz você se sentir em casa. Do pai ao filho, todo mundo é bem-vindo.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="eyebrow mt-10 !tracking-[0.4em]">Estilo <span className="text-text-3">•</span> Confiança <span className="text-text-3">•</span> Atitude</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Clube FG ───────────── */
function MemberCard() {
  const desktop = useIsDesktop();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const rx = useTransform(sy, [0, 1], [10, -10]);
  const ry = useTransform(sx, [0, 1], [-10, 10]);
  const holo = useTransform([sx, sy], ([x, y]) => `radial-gradient(circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(243,230,207,0.14), transparent 55%), linear-gradient(${115 + (x as number) * 40}deg, transparent 35%, rgba(210,184,151,0.08) 46%, rgba(239,225,200,0.16) 50%, rgba(138,113,84,0.06) 54%, transparent 65%)`);

  useEffect(() => {
    if (desktop) return;
    const onOri = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.min(1, Math.max(0, 0.5 + e.gamma / 60)));
      my.set(Math.min(1, Math.max(0, 0.5 + (e.beta - 45) / 60)));
    };
    window.addEventListener("deviceorientation", onOri);
    return () => window.removeEventListener("deviceorientation", onOri);
  }, [desktop, mx, my]);

  return (
    <div
      className="relative mx-auto w-full max-w-[460px] [perspective:1000px]"
      onMouseMove={(e) => {
        if (!desktop) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
      style={!desktop ? { animation: "float 4s ease-in-out infinite" } : undefined}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry }}
        className="relative aspect-[1.586] overflow-hidden rounded-[18px] border border-line-strong bg-[linear-gradient(135deg,#1a1814,#0b0a09_55%,#16130f)] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(210,184,151,0.35)]"
        aria-label="Cartão de membro do Clube FG"
        role="img"
      >
        <div className="absolute inset-0 opacity-30 [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,0.04)_0_1px,transparent_1px_3px)]" />
        <motion.div className="absolute inset-0" style={{ backgroundImage: holo }} />
        <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <Monogram className="text-[52px] leading-none sm:text-[64px]" />
            <span className="h-9 w-12 rounded-md bg-[linear-gradient(135deg,#8a7154,#efe1c8,#8a7154)] opacity-80" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display-x text-[22px] font-black uppercase italic tracking-wide text-text sm:text-[26px]">Clube FG</p>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.4em] text-gold">MEMBRO · EM BREVE</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function Clube() {
  return (
    <section id="clube" aria-labelledby="clube-title" className="relative overflow-hidden bg-bg-deep/70 py-24 md:py-36">
      <div className="pointer-events-none absolute right-[10%] top-1/2 size-[640px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(210,184,151,0.14),transparent_65%)]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <Eyebrow>Clube FG · Em breve</Eyebrow>
          <div id="clube-title">
            <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Cabelo na régua", <Gold key="g">o mês inteiro.</Gold>]} />
          </div>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-[48ch] text-[16px] leading-relaxed text-text-2 md:text-[18px]">
              Um plano mensal pra quem não abre mão de andar sempre alinhado. Tá chegando. Entra na lista e seja o primeiro a saber.
            </p>
          </Reveal>
          <Reveal delay={0.2} className="mt-10">
            <Magnetic><WaButton msg={MSG.clube} label="Quero ser avisado" /></Magnetic>
          </Reveal>
        </div>
        <Reveal className="order-1 lg:order-2 lg:col-span-6" y={40}>
          <MemberCard />
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
const FAQS: Array<{ q: string; a: React.ReactNode }> = [
  {
    q: "Tem horário hoje?",
    a: (
      <>
        <p>Olha o selo aqui embaixo: ele mostra se a barbearia tá aberta agora. Chama no WhatsApp que o Fábio te passa os horários livres.</p>
        <div className="mt-4 flex flex-wrap items-center gap-4"><StatusBadge /><a href={waLink()} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-gold">Ver horários no WhatsApp →</a></div>
      </>
    ),
  },
  { q: "Aceita cartão?", a: <p>Aceita sim: Pix, débito, crédito e dinheiro.</p> },
  {
    q: "Quanto custa?",
    a: (
      <p>
        Preço justo, na média do bairro. Manda no WhatsApp o serviço que você quer e o Fábio te passa o valor.{" "}
        <a href={waLink(MSG.preco)} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-gold">Perguntar valor →</a>
      </p>
    ),
  },
  {
    q: "Onde fica?",
    a: (
      <p>
        Av. Frei Vicente Bocard, 23, Reta Velha, no Esperança, Itaboraí. Fácil de achar, e dá pra estacionar na rua, em frente à barbearia.{" "}
        <a href="#onde-fica" onClick={(e) => { e.preventDefault(); scrollToId("onde-fica"); }} className="link-u font-semibold text-gold">Ver no mapa ↓</a>
      </p>
    ),
  },
  { q: "Faz corte infantil?", a: <p>Faz sim! O ambiente é familiar e criança é sempre bem-vinda.</p> },
  { q: "Qual o horário de funcionamento?", a: <p>Segunda a sábado, das 8h às 20h. Domingo fechado.</p> },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section aria-labelledby="faq-title" className="relative py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>Tira-dúvidas</Eyebrow>
            <div id="faq-title">
              <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["Pergunta que", <span key="g">a gente <Gold>responde.</Gold></span>]} />
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <ul className="flex flex-col gap-3">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={f.q} delay={i * 0.05}>
                  <li className={cn("overflow-hidden rounded-[14px] border transition-colors duration-300", isOpen ? "border-line-strong bg-surface" : "border-line bg-transparent hover:border-line-strong")}>
                    <h3>
                      <button
                        type="button"
                        className={cn("flex w-full items-center justify-between gap-6 border-l-2 px-6 py-5 text-left transition-colors", isOpen ? "border-gold" : "border-transparent")}
                        aria-expanded={isOpen}
                        aria-controls={`faq-${i}`}
                        id={`faq-btn-${i}`}
                        onClick={() => setOpen(isOpen ? null : i)}
                      >
                        <span className="font-display-x text-[18px] font-bold leading-snug md:text-[20px]">{f.q}</span>
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-gold transition-transform duration-300", isOpen && "rotate-45")} aria-hidden="true">
                          <svg viewBox="0 0 16 16" className="size-3.5" stroke="currentColor" strokeWidth="1.6"><path d="M8 2v12M2 8h12" /></svg>
                        </span>
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-${i}`}
                          role="region"
                          aria-labelledby={`faq-btn-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 260, damping: 32 }}
                        >
                          <div className="border-l-2 border-gold px-6 pb-6 text-[15.5px] leading-relaxed text-text-2">{f.a}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Onde fica ───────────── */
function MapBox() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "400px 0px" });
  const [loaded, setLoaded] = useState(false);
  return (
    <div ref={ref} className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-line bg-surface lg:aspect-auto lg:h-full lg:min-h-[480px]">
      {near && (
        <iframe
          title="Mapa: Fábio Gomes Barber, Av. Frei Vicente Bocard, 23, Esperança, Itaboraí"
          src={mapsEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoaded(true)}
          className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", loaded ? "opacity-100" : "opacity-0")}
          style={{ filter: "grayscale(1) invert(0.92) contrast(0.9)" }}
        />
      )}
      {!loaded && <FadeLines opacity={0.12} />}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full" aria-hidden="true">
        <span className="absolute left-1/2 top-[22px] size-6 -translate-x-1/2 rounded-full bg-gold/40" style={{ animation: "ping-soft 1.8s ease-out infinite" }} />
        <svg viewBox="0 0 32 40" className="relative h-10 w-8 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]"><path d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 40 16 40s16-12.5 16-24.3C32 7 24.8 0 16 0z" fill="#D2B897" /><text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fontStyle="italic" fill="#0A0908" fontFamily="Arial Black, Arial">FG</text></svg>
      </div>
    </div>
  );
}

export function OndeFica({ onCopy }: { onCopy: () => void }) {
  const [today, setToday] = useState<number>(() => spClock(new Date()).day);
  useEffect(() => { const id = setInterval(() => setToday(spClock(new Date()).day), 60_000); return () => clearInterval(id); }, []);
  const ordered = useMedia("(max-width: 767px)") ? [...HOURS.filter((h) => h.day === today), ...HOURS.filter((h) => h.day !== today)] : HOURS;
  const copy = async () => {
    try { await navigator.clipboard.writeText(ADDRESS); onCopy(); } catch { /* ignore */ }
  };
  return (
    <section id="onde-fica" aria-labelledby="onde-title" className="relative border-t border-line bg-bg-deep/40 py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Eyebrow>Onde fica</Eyebrow>
          <div id="onde-title">
            <RevealHeading className="mt-5 text-[clamp(32px,4.2vw,58px)] leading-[0.98]" lines={["No Esperança,", <Gold key="g">fácil de chegar.</Gold>]} />
          </div>
          <Reveal className="mt-8">
            <div className="flex items-start gap-3">
              <p className="text-[17px] leading-relaxed text-text">Av. Frei Vicente Bocard, 23<br /><span className="text-text-2">Reta Velha · Esperança · Itaboraí - RJ</span></p>
              <button type="button" onClick={copy} aria-label="Copiar endereço" className="mt-1 grid size-9 shrink-0 place-items-center rounded-[4px] border border-line text-gold transition-colors hover:border-gold">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
              </button>
            </div>
            <p className="mt-3 text-[14.5px] text-gold-light">Fácil acesso · estacione na rua, em frente à barbearia</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="btn-gold h-12 px-5 text-[14.5px]">
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z" /></svg>
                Como chegar (traçar rota)
              </a>
              <a href={wazeLink} target="_blank" rel="noopener noreferrer" className="btn-line h-12 px-5 text-[14.5px]">Ir pelo Waze</a>
            </div>
          </Reveal>
          <Reveal className="mt-10" delay={0.1}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="eyebrow">Horário</p>
              <StatusBadge compact />
            </div>
            <ul className="divide-y divide-line rounded-[14px] border border-line">
              {ordered.map((h) => {
                const isToday = h.day === today;
                return (
                  <li key={h.day} className={cn("relative flex items-center justify-between px-5 py-3 text-[15px]", isToday && "bg-surface")}>
                    {isToday && <motion.span layoutId="today" className="absolute inset-y-2 left-0 w-[2px] bg-gold" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE }} />}
                    <span className={cn(isToday ? "font-bold text-gold" : "text-text-2")}>{h.name}{isToday && <span className="ml-2 text-[11px] tracking-[0.2em]">HOJE</span>}</span>
                    <span className={cn(h.hours === "Fechado" ? "text-text-3" : isToday ? "font-semibold text-text" : "text-text-2")}>{h.hours}</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7" y={30}>
          <MapBox />
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── CTA final ───────────── */
export function CtaFinal({ onVisible }: { onVisible: (v: boolean) => void }) {
  const desktop = useIsDesktop();
  const ref = useRef<HTMLElement>(null);
  const vis = useInView(ref, { amount: 0.25 });
  useEffect(() => onVisible(vis), [vis, onVisible]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [desktop ? 120 : 0, desktop ? -120 : 0]);
  return (
    <>
      <Pole className="mx-auto max-w-5xl px-6" />
      <section ref={ref} aria-labelledby="cta-title" className="relative isolate overflow-hidden py-28 text-center md:py-40">
        <motion.span aria-hidden="true" style={{ y }} className="text-outline font-display-x pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 select-none text-[56vw] font-black italic leading-none opacity-[0.08] lg:text-[36vw]">
          FG
        </motion.span>
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(210,184,151,0.16),transparent_62%)]" style={{ animation: "breathe 6s ease-in-out infinite" }} aria-hidden="true" />
        <FadeLines className="-z-10" opacity={0.08} />
        <div className="mx-auto max-w-5xl px-5">
          <div id="cta-title">
            <RevealHeading className="text-[clamp(44px,8vw,120px)] italic leading-[0.92] tracking-[-0.02em] !font-black" lines={["Teu horário", <Gold key="g">tá te esperando.</Gold>]} />
          </div>
          <Reveal delay={0.15}>
            <p className="mt-6 text-[16px] text-text-2 md:text-[18px]">Segunda a sábado, das 8h às 20h · Esperança, Itaboraí</p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10 flex flex-col items-center gap-5">
            <Magnetic strength={14}><WaButton size="lg" className="shine-loop" /></Magnetic>
            <StatusBadge />
          </Reveal>
        </div>
      </section>
    </>
  );
}

/* ───────────── Rodapé ───────────── */
export function Footer() {
  return (
    <footer className="border-t border-line bg-bg-deep/85 pb-28 pt-16 md:pb-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="flex items-center gap-5 lg:col-span-4">
          <img src={logo} alt="Fábio Gomes Barber" width={96} height={96} loading="lazy" className="size-24 rounded-full object-cover" style={{ maskImage: "radial-gradient(circle, #000 60%, transparent 72%)", WebkitMaskImage: "radial-gradient(circle, #000 60%, transparent 72%)" }} />
          <div>
            <p className="font-display-x text-[20px] font-black uppercase italic">Fábio Gomes <span className="text-gold">Barber</span></p>
            <p className="mt-1 text-[12px] tracking-[0.25em] text-text-3">ESTILO • CONFIANÇA • ATITUDE</p>
          </div>
        </div>
        <div className="lg:col-span-3">
          <p className="eyebrow mb-3">Endereço</p>
          <p className="text-[14.5px] leading-relaxed text-text-2">Av. Frei Vicente Bocard, 23<br />Reta Velha · Esperança<br />Itaboraí - RJ</p>
        </div>
        <div className="lg:col-span-2">
          <p className="eyebrow mb-3">Horário</p>
          <p className="text-[14.5px] leading-relaxed text-text-2">Seg a sáb<br />8h às 20h<br /><span className="text-text-3">Domingo fechado</span></p>
        </div>
        <div className="lg:col-span-3">
          <p className="eyebrow mb-3">Contato</p>
          <ul className="flex flex-col gap-2 text-[14.5px]">
            <li><a href={waLink()} target="_blank" rel="noopener noreferrer" className="link-u text-text-2 hover:text-text">WhatsApp {WA_DISPLAY}</a></li>
            <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="link-u text-text-2 hover:text-text">Instagram @barbeariadofg</a></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-14 max-w-7xl border-t border-line px-5 pt-8 text-center md:px-8">
        <p className="text-[13px] italic text-text-3">“…que a mão do Senhor fez isso.” <span className="not-italic">(Isaías 41:20)</span></p>
        <p className="mt-3 text-[12px] text-text-3">© {new Date().getFullYear()} Fábio Gomes Barber</p>
        <p className="mt-4 text-[12.5px] text-text-3">
          Feito por{" "}
          <a href="https://baroneslabs.com.br" target="_blank" rel="noopener" className="link-u font-semibold text-gold-light">BaronesLabs</a>
        </p>
      </div>
    </footer>
  );
}
