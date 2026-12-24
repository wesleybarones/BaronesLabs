import React from "react";
import narracao from "./narracao.json";
import { Audio } from "remotion";
import {
  AbsoluteFill,
  Composition,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ---------- Marca BaronesLabs ----------
export const C = {
  bg: "#0E1325",
  bg2: "#141A33",
  cyan: "#22E4F5",
  magenta: "#E040C8",
  yellow: "#FFE11A",
  white: "#F4F6FF",
  muted: "#9AA3C7",
};

// ---------- Dados do case (troque aqui para cada novo site) ----------
export type Recurso = { titulo: string; inicio: number; duracao?: number }; // inicio/duracao em segundos da gravação
export type ReelProps = {
  video: string;
  cliente: string;
  cidade: string;
  gancho: [string, string, string]; // a linha do meio fica destacada
  aberturaInicio: number;
  recursos: Recurso[];
  checklist: string[];
  pergunta: string;
  cta: string;
  arroba: string;
  narracao?: Record<string, Fala | undefined>; // sem narração: deixe vazio
  corteTopo?: number; // px da gravação a esconder no topo (barra de status do iPhone = 82)
  larguraFonte?: number; // largura em px da gravação
};

export const lizano: ReelProps = {
  video: "lizano.mp4",
  cliente: "Lizano Semijoias",
  cidade: "Maricá-RJ",
  gancho: ["Um site de semijoias", "que vende", "pelo celular."],
  aberturaInicio: 5.0,
  recursos: [
    { titulo: "Cliente direto\nno WhatsApp", inicio: 8.4 },
    { titulo: "Vitrine por\ncoleção", inicio: 11.8 },
    { titulo: "Depoimentos\nque vendem", inicio: 19.4 },
    { titulo: "Calculadora\nde desconto", inicio: 30.0 },
    { titulo: "Dúvidas respondidas\nantes do DM", inicio: 35.6 },
  ],
  checklist: ["Feito do zero, sem template", "Pensado pro celular", "Pronto pra vender"],
  pergunta: "Quer um assim pro\nseu negócio?",
  cta: "Comenta SITE",
  arroba: "@wesleybarones",
  narracao: narracao as Record<string, Fala | undefined>,
};

export const laryssa: ReelProps = {
  video: "laryssa.mp4",
  cliente: "Dra. Laryssa Vargas",
  cidade: "São Gonçalo",
  gancho: ["Site de harmonização", "que passa", "confiança."],
  aberturaInicio: 0.3,
  recursos: [
    { titulo: "Vídeos do\natendimento", inicio: 4.5, duracao: 3.0 },
    { titulo: "Procedimentos\nexplicados", inicio: 7.8, duracao: 3.2 },
    { titulo: "Antes e depois\nque você arrasta", inicio: 11.4, duracao: 7.6 },
    { titulo: "Depoimentos\nreais", inicio: 19.7, duracao: 2.9 },
    { titulo: "Quiz que leva\npro WhatsApp", inicio: 22.9, duracao: 4.1 },
    { titulo: "Dúvidas respondidas\nantes do DM", inicio: 27.3, duracao: 3.3 },
  ],
  checklist: ["Feito do zero, sem template", "Pensado pro celular", "Paciente direto no WhatsApp"],
  pergunta: "Quer um assim pro\nseu negócio?",
  cta: "Comenta SITE",
  arroba: "@wesleybarones",
  corteTopo: 0,
  larguraFonte: 780,
};

export const papelRj: ReelProps = {
  video: "papelderj.mp4",
  cliente: "Papel de Parede RJ",
  cidade: "Rio de Janeiro",
  gancho: ["Papel de parede", "do antes", "ao \u201camei\u201d."],
  aberturaInicio: 2.6,
  recursos: [
    { titulo: "Antes e depois\nque você arrasta", inicio: 7.9, duracao: 3.9 },
    { titulo: "Ambientes com\ntrabalhos reais", inicio: 12.6, duracao: 4.0 },
    { titulo: "Tecnologia explicada\ncamada por camada", inicio: 17.2, duracao: 3.7 },
    { titulo: "Teste da limpeza\nna tela", inicio: 21.6, duracao: 5.4 },
    { titulo: "Comparativo\nhonesto", inicio: 27.9, duracao: 4.8 },
    { titulo: "Dúvidas respondidas\nantes do DM", inicio: 40.6, duracao: 3.6 },
  ],
  checklist: ["Feito do zero, sem template", "Pensado pro celular", "Orçamento direto no WhatsApp"],
  pergunta: "Quer um assim pro\nseu negócio?",
  cta: "Comenta SITE",
  arroba: "@wesleybarones",
  corteTopo: 0,
  larguraFonte: 780,
};

// ---------- Tempos (30fps) ----------
const FPS = 30;
const HOOK = 75;
const ABERTURA = 120;
const RECURSO = 78;
const CHECK = 96;
const OUTRO = 120;

// Narração: gerada por scripts/gerar_narracao.py (arquivo + duração em frames por cena)
export type Fala = { arquivo: string; frames: number };
const cenas = (p: ReelProps) => [
  { id: "gancho", base: HOOK },
  { id: "abertura", base: ABERTURA },
  ...p.recursos.map((r, i) => ({ id: `r${i}`, base: r.duracao ? Math.round(r.duracao * FPS) : RECURSO })),
  { id: "check", base: CHECK },
  { id: "final", base: OUTRO },
].map((c) => ({ ...c, dur: Math.max(c.base, (p.narracao?.[c.id]?.frames ?? 0) + 12) }));

const total = (p: ReelProps) => cenas(p).reduce((a, c) => a + c.dur, 0);

export const ReelLaryssa = () => (
  <Composition id="ReelLaryssa" component={ReelSite} durationInFrames={total(laryssa)} fps={FPS} width={1080} height={1920} defaultProps={laryssa} />
);

export const ReelPapelRj = () => (
  <Composition id="ReelPapelRj" component={ReelSite} durationInFrames={total(papelRj)} fps={FPS} width={1080} height={1920} defaultProps={papelRj} />
);

export const MyComposition = () => (
  <Composition
    id="ReelSite"
    component={ReelSite}
    durationInFrames={total(lizano)}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={lizano}
  />
);

// ---------- Fontes locais ----------
export const useFonts = () => {
  const [handle] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const faces = [
      new FontFace("Inter", `url(${staticFile("Inter-Medium.otf")})`, { weight: "500" }),
      new FontFace("Inter", `url(${staticFile("Inter-Bold.otf")})`, { weight: "700" }),
      new FontFace("Inter", `url(${staticFile("Inter-Black.otf")})`, { weight: "900" }),
    ];
    Promise.all(faces.map((f) => f.load())).then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    });
  }, [handle]);
};

const useSpring = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

// ---------- Fundo ----------
export const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const a = frame / 90;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.bg2} 2px, transparent 2px), linear-gradient(90deg, ${C.bg2} 2px, transparent 2px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0 ${frame * 0.6}px`,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute", width: 1100, height: 1100, borderRadius: "50%",
          left: -350 + Math.sin(a) * 120, top: 250 + Math.cos(a) * 140,
          background: `radial-gradient(circle, ${C.cyan}33, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute", width: 1100, height: 1100, borderRadius: "50%",
          right: -380 + Math.cos(a) * 120, bottom: -200 + Math.sin(a) * 140,
          background: `radial-gradient(circle, ${C.magenta}30, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Texto de apoio ----------
const Etiqueta: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const s = useSpring(delay, 200);
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 26px",
        border: `2px solid ${C.cyan}66`, borderRadius: 999, color: C.cyan,
        fontSize: 30, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase",
        opacity: s, transform: `translateY(${(1 - s) * 20}px)`,
      }}
    >
      <span style={{ width: 12, height: 12, borderRadius: 6, background: C.yellow, boxShadow: `0 0 14px ${C.yellow}` }} />
      {children}
    </div>
  );
};

// ---------- Cena 1: gancho ----------
const Gancho: React.FC<{ p: ReelProps }> = ({ p }) => {
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 90 }}>
      <div style={{ marginBottom: 60 }}>
        <Etiqueta>Case · {p.cliente}</Etiqueta>
      </div>
      {p.gancho.map((l, i) => (
        <Linha key={i} texto={l} delay={6 + i * 9} destaque={i === 1} />
      ))}
    </AbsoluteFill>
  );
};

const Linha: React.FC<{ texto: string; delay: number; destaque?: boolean }> = ({ texto, delay, destaque }) => {
  const s = useSpring(delay, 12);
  return (
    <div
      style={{
        fontSize: destaque ? 150 : 96, fontWeight: 900, lineHeight: 1.08, textAlign: "center",
        color: destaque ? C.cyan : C.white,
        textShadow: destaque ? `0 0 40px ${C.cyan}88, 4px 4px 0 ${C.magenta}` : "none",
        opacity: s, transform: `translateY(${(1 - s) * 80}px) scale(${0.85 + s * 0.15})`,
      }}
    >
      {texto}
    </div>
  );
};

// ---------- Celular ----------
const TELA_W = 600;
const TELA_H = 1224; // proporção da gravação sem a barra de status
const Celular: React.FC<{ video: string; inicio: number; rotY: number; rotX: number; escala: number; y: number; corte?: number; fonteW?: number }> = ({
  video, inicio, rotY, rotX, escala, y, corte = 82, fonteW = 588,
}) => {
  return (
    <div
      style={{
        position: "absolute", left: "50%", top: y,
        transform: `translateX(-50%) perspective(2200px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${escala})`,
        transformOrigin: "50% 0%",
        padding: 22, borderRadius: 96, background: "linear-gradient(145deg,#2a2f45,#07080f)",
        boxShadow: `0 0 0 3px #3a4060, 0 0 60px ${C.cyan}55, 30px 60px 120px #000c`,
      }}
    >
      <div style={{ width: TELA_W, height: TELA_H, borderRadius: 76, overflow: "hidden", position: "relative", background: "#000" }}>
        <OffthreadVideo
          src={staticFile(video)}
          muted
          trimBefore={Math.round(inicio * FPS)}
          style={{ position: "absolute", width: TELA_W, top: -corte * (TELA_W / fonteW), left: 0 }}
        />
        {/* reflexo */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, #ffffff14 0%, transparent 35%)" }} />
      </div>
    </div>
  );
};

// ---------- Cena 2: abertura do site ----------
const Abertura: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const s = useSpring(0, 16);
  const deriva = interpolate(frame, [0, ABERTURA], [0, 1]);
  return (
    <AbsoluteFill>
      <Titulo texto={"Tudo começa\npela primeira impressão"} />
      <Celular
        corte={p.corteTopo}
        fonteW={p.larguraFonte}
        video={p.video}
        inicio={p.aberturaInicio}
        rotY={interpolate(s, [0, 1], [-35, -8]) + deriva * 4}
        rotX={interpolate(s, [0, 1], [25, 4])}
        escala={0.98}
        y={interpolate(s, [0, 1], [1900, 520])}
      />
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string; numero?: string }> = ({ texto, numero }) => {
  const s = useSpring(2, 13);
  return (
    <div
      style={{
        position: "absolute", top: 150, left: 90, right: 90, textAlign: "center",
        opacity: s, transform: `translateY(${(1 - s) * -40}px)`,
      }}
    >
      {numero && (
        <div style={{ color: C.yellow, fontSize: 40, fontWeight: 900, letterSpacing: 6, marginBottom: 10, textShadow: `0 0 18px ${C.yellow}88` }}>
          {numero}
        </div>
      )}
      <div style={{ color: C.white, fontSize: 84, fontWeight: 900, lineHeight: 1.05, whiteSpace: "pre-line" }}>{texto}</div>
    </div>
  );
};

// ---------- Cena 3: recursos ----------
const RecursoCena: React.FC<{ p: ReelProps; r: Recurso; i: number }> = ({ p, r, i }) => {
  const frame = useCurrentFrame();
  const punch = useSpring(0, 11);
  const lado = i % 2 === 0 ? 1 : -1;
  const flash = interpolate(frame, [0, 6], [0.5, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Titulo numero={`0${i + 1}`} texto={r.titulo} />
      <Celular
        corte={p.corteTopo}
        fonteW={p.larguraFonte}
        video={p.video}
        inicio={r.inicio}
        rotY={lado * (6 - punch * 2) + Math.sin(frame / 25) * 1.5}
        rotX={3}
        escala={interpolate(punch, [0, 1], [1.08, 0.92])}
        y={interpolate(punch, [0, 1], [600, 600])}
      />
      <AbsoluteFill style={{ background: C.cyan, opacity: flash * 0.35 }} />
    </AbsoluteFill>
  );
};

// ---------- Cena 4: checklist ----------
const Checklist: React.FC<{ p: ReelProps }> = ({ p }) => (
  <AbsoluteFill style={{ justifyContent: "center", padding: 110, gap: 50 }}>
    <div style={{ marginBottom: 20 }}>
      <Etiqueta>{p.cliente} · {p.cidade}</Etiqueta>
    </div>
    {p.checklist.map((t, i) => (
      <ItemCheck key={i} texto={t} delay={8 + i * 12} />
    ))}
  </AbsoluteFill>
);

const ItemCheck: React.FC<{ texto: string; delay: number }> = ({ texto, delay }) => {
  const s = useSpring(delay, 13);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 36, opacity: s, transform: `translateX(${(1 - s) * -120}px)` }}>
      <div
        style={{
          width: 96, height: 96, borderRadius: 26, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: `${C.cyan}22`, border: `3px solid ${C.cyan}`, boxShadow: `0 0 30px ${C.cyan}66`,
          color: C.cyan, fontSize: 60, fontWeight: 900, transform: `scale(${s})`,
        }}
      >
        ✓
      </div>
      <div style={{ color: C.white, fontSize: 66, fontWeight: 800, lineHeight: 1.1 }}>{texto}</div>
    </div>
  );
};

// ---------- Cena 5: final ----------
const Final: React.FC<{ p: ReelProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const s1 = useSpring(0, 14);
  const s2 = useSpring(14, 12);
  const s3 = useSpring(28, 10);
  const pulso = 1 + Math.sin(Math.max(0, frame - 40) / 5) * 0.04;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 90 }}>
      <Img
        src={staticFile("barones-labs-logo-transparente.png")}
        style={{ width: 760, opacity: s1, transform: `scale(${0.8 + s1 * 0.2})`, marginBottom: 90 }}
      />
      <div
        style={{
          color: C.white, fontSize: 92, fontWeight: 900, lineHeight: 1.05, textAlign: "center", whiteSpace: "pre-line",
          opacity: s2, transform: `translateY(${(1 - s2) * 40}px)`,
        }}
      >
        {p.pergunta}
      </div>
      <div
        style={{
          marginTop: 70, padding: "30px 70px", borderRadius: 999, background: C.yellow, color: C.bg,
          fontSize: 64, fontWeight: 900, boxShadow: `0 0 60px ${C.yellow}88`,
          opacity: s3, transform: `scale(${s3 * pulso})`,
        }}
      >
        {p.cta}
      </div>
      <div style={{ marginTop: 50, color: C.muted, fontSize: 44, fontWeight: 700, opacity: s3 }}>{p.arroba}</div>
    </AbsoluteFill>
  );
};

// ---------- Efeitos sonoros ----------
const Sfx: React.FC<{ nome: string; em?: number; volume?: number }> = ({ nome, em = 0, volume = 0.5 }) => (
  <Sequence from={em} layout="none">
    <Audio src={staticFile(`sfx/${nome}.wav`)} volume={volume} />
  </Sequence>
);

const Voz: React.FC<{ n?: Record<string, Fala | undefined>; id: string; em?: number }> = ({ n, id, em = 4 }) => {
  const f = n?.[id];
  if (!f) return null;
  return (
    <Sequence from={em} layout="none">
      <Audio src={staticFile(f.arquivo)} volume={1} />
    </Sequence>
  );
};

// ---------- Montagem ----------
export const ReelSite: React.FC<ReelProps> = (p) => {
  useFonts();
  const c = cenas(p);
  let t = 0;
  const at = (k: number) => {
    const from = t;
    t += c[k].dur;
    return { from, durationInFrames: c[k].dur };
  };
  const nR = p.recursos.length;
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>
      <Fundo />
      <Sequence {...at(0)}>
        <Gancho p={p} />
        <Sfx nome="impact" volume={0.7} />
        {[6, 15, 24].map((f) => <Sfx key={f} nome="pop" em={f} volume={0.35} />)}
        <Voz n={p.narracao} id="gancho" em={2} />
      </Sequence>
      <Sequence {...at(1)}>
        <Abertura p={p} />
        <Sfx nome="whoosh" volume={0.6} />
        <Voz n={p.narracao} id="abertura" em={10} />
      </Sequence>
      {p.recursos.map((r, i) => (
        <Sequence key={i} {...at(2 + i)}>
          <RecursoCena p={p} r={r} i={i} />
          <Sfx nome="whoosh" volume={0.3} />
          <Sfx nome="ding" em={3} volume={0.18} />
          <Voz n={p.narracao} id={`r${i}`} em={6} />
        </Sequence>
      ))}
      <Sequence {...at(2 + nR)}>
        <Checklist p={p} />
        {[8, 20, 32].map((f) => <Sfx key={f} nome="check" em={f} volume={0.35} />)}
        <Voz n={p.narracao} id="check" em={6} />
        <Sfx nome="riser" em={c[2 + nR].dur - 36} volume={0.4} />
      </Sequence>
      <Sequence {...at(3 + nR)}>
        <Final p={p} />
        <Sfx nome="impact" volume={0.6} />
        <Sfx nome="pop" em={28} volume={0.5} />
        <Voz n={p.narracao} id="final" em={8} />
      </Sequence>
    </AbsoluteFill>
  );
};
