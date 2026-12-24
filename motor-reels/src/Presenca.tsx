import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  Sequence,
  Still,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useFonts } from "./Composition";

// Reel "Presença": empresa boa na vida real, pequena no celular.
// Identidade: fundo #0B0C11, cards #131418, ciano #00F0FF, lima #D4FF24 só pontual.
export const K = {
  bg: "#0B0C11",
  card: "#131418",
  card2: "#1A1C22",
  line: "#FFFFFF14",
  cyan: "#00F0FF",
  lime: "#D4FF24",
  white: "#F2F4F7",
  muted: "#8A8F9C",
  dim: "#4A4E5A",
};
const FPS = 30;
const W = 1080;

// ---------- Cenas (frames) ----------
type Cena = { id: string; dur: number; fala: string; legenda: boolean };
// *palavra* = destaque em ciano
export const CENAS: Cena[] = [
  { id: "gancho", dur: 90, fala: "Sua empresa é boa. Mas no celular, *ninguém* *vê* *isso.*", legenda: false },
  { id: "contraste", dur: 195, fala: "Na vida real: *agenda* *cheia* e cliente indicando cliente. No celular: *perfil* *parado* e informação espalhada.", legenda: true },
  { id: "sinais", dur: 66, fala: "E isso *custa* *cliente.* Três sinais.", legenda: true },
  { id: "busca", dur: 126, fala: "Um: pesquisam barbearia perto de mim… e aparece o *concorrente.*", legenda: true },
  { id: "posts", dur: 114, fala: "Dois: cada post da clínica parece de uma *empresa* *diferente.*", legenda: true },
  { id: "whats", dur: 150, fala: "Três: o cliente quer comprar na loja, mas não acha o *WhatsApp.* E *desiste.*", legenda: true },
  { id: "virada", dur: 186, fala: "Agora, sua empresa *do* *tamanho* *que* *ela* *é:* site próprio, cara reconhecível e WhatsApp a um toque.", legenda: true },
  { id: "prova", dur: 84, fala: "É assim que nossos clientes *avaliam.*", legenda: true },
  { id: "pergunta", dur: 126, fala: "Me fala, com sinceridade: quem te acha no celular *confiaria* *em* *você?*", legenda: false },
  { id: "cta", dur: 156, fala: "Comenta *SITE* que eu te mostro como ficaria o seu. Com garantia de 7 dias.", legenda: false },
];
export const TOTAL = CENAS.reduce((a, c) => a + c.dur, 0);
export const inicioCena = (id: string) => {
  let t = 0;
  for (const c of CENAS) {
    if (c.id === id) return t;
    t += c.dur;
  }
  return t;
};

// ---------- Utilidades ----------
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, s: number, d: number) =>
  interpolate(f, [s, s + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const useSp = (delay = 0, damping = 15) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping } });
};
export const Som: React.FC<{ s: string; em?: number; v?: number }> = ({ s, em = 0, v = 0.5 }) => (
  <Sequence from={em} layout="none">
    <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
  </Sequence>
);

// palavras -> tempos (proporcional ao tamanho, como a fala)
export const tempos = (fala: string, de: number, ate: number) => {
  const ws = fala.split(" ");
  const pesos = ws.map((w) => w.replace(/\*/g, "").length + 2.5 + (/[.,:?…]$/.test(w.replace(/\*/g, "")) ? 4 : 0));
  const tot = pesos.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ws.map((w, i) => {
    const t = de + ((ate - de) * acc) / tot;
    acc += pesos[i];
    return { w: w.replace(/\*/g, ""), destaque: w.startsWith("*"), t: Math.round(t) };
  });
};

// ---------- Fundo com circuitos quase invisíveis ----------
export const Circuitos: React.FC = () => {
  const f = useCurrentFrame();
  const linhas: string[] = [];
  const nos: [number, number][] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) {
    let x = Math.round(rnd() * 12) * 90;
    let y = Math.round(rnd() * 22) * 90;
    let d = `M${x} ${y}`;
    for (let k = 0; k < 4; k++) {
      if (rnd() > 0.5) x += (rnd() > 0.5 ? 1 : -1) * 90 * (1 + Math.floor(rnd() * 3));
      else y += 90 * (1 + Math.floor(rnd() * 3));
      d += ` L${x} ${y}`;
    }
    linhas.push(d);
    nos.push([x, y]);
  }
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at 50% 38%, ${K.cyan}12, transparent 70%), radial-gradient(ellipse 60% 40% at 50% 105%, ${K.cyan}0A, transparent 70%)`,
        }}
      />
      <svg width={W} height={1920} style={{ position: "absolute", transform: `translateY(${-(f * 0.15) % 90}px)`, opacity: 0.55 }}>
        {linhas.map((d, i) => (
          <path key={i} d={d} stroke="#FFFFFF" strokeOpacity={0.035} strokeWidth={2} fill="none" />
        ))}
        {nos.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5} fill="none" stroke="#FFFFFF" strokeOpacity={0.05} strokeWidth={2} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, #05060A 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- Logo real como assinatura ----------
export const Assinatura: React.FC<{ larg?: number; top?: number; op?: number }> = ({ larg = 190, top = 150, op = 0.8 }) => (
  <Img
    src={staticFile("barones-labs-logo-transparente.png")}
    style={{ position: "absolute", top, left: (W - larg) / 2, width: larg, opacity: op }}
  />
);

// ---------- Legenda palavra por palavra ----------
const Legenda: React.FC<{ fala: string; de: number; ate: number; y?: number }> = ({ fala, de, ate, y = 1400 }) => {
  const f = useCurrentFrame();
  const ws = tempos(fala, de, ate);
  // blocos curtos: quebra em pontuação ou a cada 5 palavras
  const blocos: number[][] = [];
  let cur: number[] = [];
  ws.forEach((w, i) => {
    cur.push(i);
    if (/[.,:?…]$/.test(w.w) || cur.length >= 5) {
      blocos.push(cur);
      cur = [];
    }
  });
  if (cur.length) blocos.push(cur);
  let atual = -1;
  ws.forEach((w, i) => {
    if (f >= w.t) atual = i;
  });
  if (atual < 0) return null;
  const bloco = blocos.find((b) => b.includes(atual))!;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 70,
        width: W - 140,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "4px 18px",
        fontSize: 64,
        fontWeight: 900,
        letterSpacing: -1,
        lineHeight: 1.12,
      }}
    >
      {bloco.map((i) => {
        const w = ws[i];
        const vis = f >= w.t;
        const p = interpolate(f, [w.t, w.t + 5], [0, 1], clamp);
        const ativa = i === atual;
        return (
          <span
            key={i}
            style={{
              color: w.destaque ? K.cyan : K.white,
              opacity: vis ? 0.35 + 0.65 * p : 0,
              transform: `translateY(${(1 - p) * 14}px) scale(${ativa ? 1.06 : 1})`,
              textShadow: w.destaque ? `0 0 28px ${K.cyan}66` : "0 4px 18px #000a",
              display: "inline-block",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Peças ----------
const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; brilho?: boolean }> = ({ style, children, brilho }) => (
  <div
    style={{
      position: "absolute",
      background: K.card,
      borderRadius: 36,
      border: `1.5px solid ${brilho ? K.cyan + "55" : K.line}`,
      boxShadow: brilho ? `0 0 60px ${K.cyan}22, 0 30px 80px #0009` : "0 30px 80px #0009",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

const Titulo: React.FC<{ n?: string; texto: string; atraso?: number }> = ({ n, texto, atraso = 0 }) => {
  const s = useSp(atraso, 16);
  return (
    <div
      style={{
        position: "absolute",
        top: 270,
        width: W,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        opacity: s,
        transform: `translateY(${(1 - s) * 30}px)`,
      }}
    >
      {n && (
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: 37,
            border: `3px solid ${K.cyan}`,
            color: K.cyan,
            fontSize: 42,
            fontWeight: 900,
            display: "grid",
            placeItems: "center",
            boxShadow: `0 0 30px ${K.cyan}44`,
          }}
        >
          {n}
        </div>
      )}
      <div style={{ color: K.white, fontSize: 58, fontWeight: 900, letterSpacing: -1.5 }}>{texto}</div>
    </div>
  );
};

export const Check: React.FC<{ size?: number; cor?: string }> = ({ size = 34, cor = K.cyan }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={12} cy={12} r={11} fill={cor} />
    <path d="M7 12.5l3.2 3.2L17 9" stroke={K.bg} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const IconeZap: React.FC<{ size?: number; cor?: string; fundo?: string }> = ({ size = 40, cor = K.bg, fundo = "transparent" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.6 21.4l4.7-1.2A9.5 9.5 0 1 0 12 2.5z" fill={fundo} stroke={cor} strokeWidth={1.8} />
    <path
      d="M8.6 7.6c.3-.4.8-.4 1 0l.9 1.9c.1.3 0 .6-.2.8l-.6.6c.6 1.3 1.6 2.3 2.9 2.9l.6-.6c.2-.2.5-.3.8-.2l1.9.9c.4.2.4.7 0 1-.9.9-2.2 1.2-3.4.6a9 9 0 0 1-4.6-4.6c-.5-1.2-.3-2.5.7-3.3z"
      fill={cor}
    />
  </svg>
);
export const Lupa: React.FC<{ size?: number; cor?: string }> = ({ size = 40, cor = K.muted }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={10.5} cy={10.5} r={6.5} stroke={cor} strokeWidth={2.4} fill="none" />
    <path d="M15.5 15.5L21 21" stroke={cor} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);
export const Estrela: React.FC<{ size: number; prog: number; fill: number }> = ({ size, prog, fill }) => {
  const d = "M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2l-6 3.3 1.3-6.7-5-4.6 6.8-.8z";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: "visible" }}>
      <path d={d} fill={K.cyan} fillOpacity={fill} stroke={K.cyan} strokeWidth={1.2} strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - prog * 100} style={{ filter: `drop-shadow(0 0 ${8 * fill}px ${K.cyan})` }} />
    </svg>
  );
};
const Barra: React.FC<{ w: number; h?: number; cor?: string; style?: React.CSSProperties }> = ({ w, h = 16, cor = "#2A2D35", style }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: cor, ...style }} />
);

// =============== CENA 1: gancho ===============
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const a = ease(f, 0, 6);
  const b = ease(f, 24, 10);
  const c = ease(f, 34, 10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 560, width: W, textAlign: "center", fontWeight: 900, letterSpacing: -3 }}>
        <div style={{ fontSize: 98, color: K.white, opacity: a, transform: `scale(${0.94 + 0.06 * a})` }}>Sua empresa é boa.</div>
        <div style={{ fontSize: 86, color: K.muted, marginTop: 70, opacity: b, transform: `translateY(${(1 - b) * 24}px)` }}>Mas no celular,</div>
        <div
          style={{
            fontSize: 124,
            color: K.cyan,
            marginTop: 6,
            lineHeight: 1.02,
            opacity: c,
            transform: `translateY(${(1 - c) * 30}px)`,
            textShadow: `0 0 50px ${K.cyan}55`,
          }}
        >
          ninguém
          <br />
          vê isso.
        </div>
      </div>
      <Som s="impact" em={0} v={0.55} />
      <Som s="whoosh" em={22} v={0.35} />
      <Som s="glint" em={34} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 2: contraste ===============
const Contraste: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  const L = useSp(0, 16);
  const R = useSp(78, 16);
  const apaga = ease(f, 140, 20);
  const slots = Array.from({ length: 20 });
  const bolhas = ["Indiquei vocês!", "Melhor da cidade", "Já marquei de novo"];
  const chips = [
    { t: "Horário? Só no story", x: 30, y: 600, r: -6 },
    { t: "Endereço num comentário", x: 60, y: 680, r: 4 },
    { t: "Telefone antigo", x: 140, y: 760, r: -3 },
  ];
  return (
    <AbsoluteFill>
      {/* vida real */}
      <Card brilho style={{ left: 45, top: 270, width: 480, height: 900, opacity: L, transform: `translateX(${(1 - L) * -60}px)` }}>
        <div style={{ padding: 34 }}>
          <div style={{ color: K.cyan, fontSize: 40, fontWeight: 900 }}>Na vida real</div>
          <div style={{ color: K.muted, fontSize: 26, fontWeight: 700, marginTop: 26 }}>Agenda da semana</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginTop: 14 }}>
            {slots.map((_, i) => {
              const p = ease(f, 10 + i * 2.2, 6);
              return (
                <div key={i} style={{ height: 50, borderRadius: 10, background: "#22252D", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", inset: 0, background: K.cyan, opacity: 0.85 * p, transform: `scaleX(${p})`, transformOrigin: "left" }} />
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 16 }}>
            {bolhas.map((b, i) => {
              const s = spring({ frame: f - 40 - i * 9, fps: FPS, config: { damping: 13 } });
              return (
                <div
                  key={i}
                  style={{
                    alignSelf: i % 2 ? "flex-end" : "flex-start",
                    background: K.card2,
                    borderLeft: `5px solid ${K.cyan}`,
                    borderRadius: 18,
                    padding: "16px 22px",
                    color: K.white,
                    fontSize: 30,
                    fontWeight: 700,
                    opacity: s,
                    transform: `scale(${0.8 + 0.2 * s})`,
                  }}
                >
                  “{b}”
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 14, opacity: ease(f, 66, 8) }}>
            <Check size={40} />
            <div style={{ color: K.white, fontSize: 30, fontWeight: 800 }}>Trabalho bem feito</div>
          </div>
        </div>
      </Card>
      {/* no celular */}
      <Card
        style={{
          left: 555,
          top: 270,
          width: 480,
          height: 900,
          opacity: R * (1 - 0.45 * apaga),
          transform: `translateX(${(1 - R) * 60}px)`,
          filter: `grayscale(${apaga})`,
        }}
      >
        <div style={{ padding: 34, position: "relative", height: "100%" }}>
          <div style={{ color: K.muted, fontSize: 40, fontWeight: 900 }}>No celular</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 28 }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: "#2A2D35" }} />
            <div>
              <Barra w={190} h={20} />
              <Barra w={120} h={14} style={{ marginTop: 12 }} />
            </div>
          </div>
          <div style={{ marginTop: 22, color: K.muted, fontSize: 26, fontWeight: 700 }}>Último post: há 3 meses</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginTop: 20 }}>
            {["#2B2E36", "#33302F", "#2A3330", "#2F2B36", "#2B2E36", "#302E2C"].map((c, i) => (
              <div key={i} style={{ height: 124, background: c, borderRadius: 6 }} />
            ))}
          </div>
          {chips.map((c, i) => {
            const s = spring({ frame: f - 96 - i * 8, fps: FPS, config: { damping: 12 } });
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: c.x - 20,
                  top: c.y,
                  background: "#24262D",
                  border: "1.5px dashed #555A66",
                  color: "#C9CCD3",
                  borderRadius: 14,
                  padding: "12px 18px",
                  fontSize: 26,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  opacity: s,
                  transform: `rotate(${c.r}deg) scale(${0.85 + 0.15 * s})`,
                }}
              >
                {c.t}
              </div>
            );
          })}
        </div>
      </Card>
      <Som s="whoosh" em={0} v={0.35} />
      {[0, 1, 2, 3].map((i) => (
        <Som key={i} s="tick" em={12 + i * 10} v={0.18} />
      ))}
      {[0, 1, 2].map((i) => (
        <Som key={`b${i}`} s="pop" em={40 + i * 9} v={0.35} />
      ))}
      <Som s="check" em={66} v={0.35} />
      <Som s="whoosh" em={78} v={0.35} />
      {[0, 1, 2].map((i) => (
        <Som key={`c${i}`} s="pop" em={96 + i * 8} v={0.25} />
      ))}
      <Som s="glitch" em={140} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 3: três sinais ===============
const Sinais: React.FC = () => {
  const f = useCurrentFrame();
  const anel = ease(f, 18, 24);
  const s = useSp(18, 11);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 400, left: (W - 460) / 2, width: 460, height: 460 }}>
        <svg width={460} height={460} style={{ position: "absolute" }}>
          <circle cx={230} cy={230} r={210} stroke="#FFFFFF12" strokeWidth={10} fill="none" />
          <circle
            cx={230}
            cy={230}
            r={210}
            stroke={K.cyan}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - anel * 100}
            transform="rotate(-90 230 230)"
            style={{ filter: `drop-shadow(0 0 14px ${K.cyan})` }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
          <div style={{ textAlign: "center", transform: `scale(${s})` }}>
            <div style={{ fontSize: 230, fontWeight: 900, color: K.cyan, lineHeight: 0.9, textShadow: `0 0 50px ${K.cyan}66` }}>3</div>
            <div style={{ fontSize: 50, fontWeight: 900, color: K.white, marginTop: 4 }}>sinais</div>
          </div>
        </div>
      </div>
      <Som s="riser" em={0} v={0.25} />
      <Som s="impact" em={18} v={0.45} />
    </AbsoluteFill>
  );
};

// =============== CENA 4: busca (barbearia) ===============
const Busca: React.FC = () => {
  const f = useCurrentFrame();
  const termo = "barbearia perto de mim";
  const n = Math.max(0, Math.min(termo.length, Math.floor((f - 10) / 1.6)));
  const card = useSp(0, 16);
  const res = [
    { nome: "Barbearia do concorrente", sub: "Aberto agora · 400 m", top: true },
    { nome: "Studio Navalha", sub: "Aberto agora · 900 m" },
    { nome: "Corte & Cia", sub: "Fecha às 20h · 1,2 km" },
  ];
  const cursor = Math.floor(f / 8) % 2 === 0 && n < termo.length;
  return (
    <AbsoluteFill>
      <Titulo n="1" texto="Não te encontram" />
      <Card style={{ left: 70, top: 420, width: 940, height: 820, opacity: card, transform: `translateY(${(1 - card) * 40}px)` }}>
        <div style={{ padding: 36 }}>
          <div
            style={{
              height: 104,
              borderRadius: 52,
              background: K.card2,
              border: `2px solid ${n > 0 ? K.cyan + "88" : K.line}`,
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "0 34px",
            }}
          >
            <Lupa size={44} cor={K.cyan} />
            <div style={{ color: K.white, fontSize: 42, fontWeight: 700 }}>
              {termo.slice(0, n)}
              <span style={{ opacity: cursor ? 1 : 0, color: K.cyan }}>|</span>
            </div>
          </div>
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 18 }}>
            {res.map((r, i) => {
              const s = spring({ frame: f - 52 - i * 7, fps: FPS, config: { damping: 15 } });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    padding: "22px 26px",
                    borderRadius: 24,
                    background: r.top ? "#1C1F26" : "#17191E",
                    border: `1.5px solid ${r.top ? "#FFFFFF2A" : "#FFFFFF0D"}`,
                    opacity: s,
                    transform: `translateY(${(1 - s) * 40}px)`,
                  }}
                >
                  <div style={{ width: 86, height: 86, borderRadius: 18, background: "#2B2F38" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ color: K.white, fontSize: 36, fontWeight: 800 }}>{r.nome}</div>
                    <div style={{ color: K.muted, fontSize: 26, fontWeight: 600, marginTop: 6 }}>{r.sub}</div>
                  </div>
                  {r.top && <div style={{ color: K.white, fontSize: 26, fontWeight: 800, background: "#FFFFFF14", padding: "8px 16px", borderRadius: 12 }}>1º</div>}
                </div>
              );
            })}
            {(() => {
              const s = ease(f, 86, 10);
              return (
                <div
                  style={{
                    padding: "26px",
                    borderRadius: 24,
                    border: `2.5px dashed ${K.cyan}66`,
                    color: K.cyan,
                    fontSize: 34,
                    fontWeight: 900,
                    textAlign: "center",
                    opacity: s,
                  }}
                >
                  A sua barbearia não aparece
                </div>
              );
            })()}
          </div>
        </div>
      </Card>
      {Array.from({ length: 12 }).map((_, i) => (
        <Som key={i} s="tecla" em={10 + i * 3} v={0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <Som key={`r${i}`} s="swipe" em={52 + i * 7} v={0.25} />
      ))}
      <Som s="erro" em={86} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 5: posts sem identidade (clínica) ===============
const Posts: React.FC = () => {
  const f = useCurrentFrame();
  const estilos: { bg: string; cor: string; fonte: string; peso: number; txt: string; caixa?: boolean; tam: number }[] = [
    { bg: "#F4C6D8", cor: "#8A2B54", fonte: "Georgia, serif", peso: 400, txt: "Clínica Vida", tam: 44, caixa: false },
    { bg: "#1E3A8A", cor: "#E9F0FF", fonte: "Impact, sans-serif", peso: 900, txt: "CLÍNICA VIDA", tam: 46, caixa: true },
    { bg: "#E7F7EC", cor: "#1F7A45", fonte: "'Comic Sans MS', cursive", peso: 700, txt: "clinica vida :)", tam: 40 },
    { bg: "#6D28D9", cor: "#FDF4FF", fonte: "Courier New, monospace", peso: 700, txt: "Clín. Vida", tam: 42 },
    { bg: "#F1F1F1", cor: "#B91C1C", fonte: "Times New Roman, serif", peso: 700, txt: "PROMOÇÃO!!!", tam: 44, caixa: true },
    { bg: "#0F766E", cor: "#CCFBF1", fonte: "Verdana, sans-serif", peso: 400, txt: "Vida Clínica", tam: 36 },
  ];
  return (
    <AbsoluteFill>
      <Titulo n="2" texto="Cada post, uma empresa" />
      <div style={{ position: "absolute", top: 440, left: 90, width: 900, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
        {estilos.map((e, i) => {
          const s = spring({ frame: f - 8 - i * 6, fps: FPS, config: { damping: 11 } });
          const tremor = f > 60 ? Math.sin(f * 1.7 + i * 2) * 4 : 0;
          const rot = [-5, 4, -2, 6, -4, 3][i];
          return (
            <div
              key={i}
              style={{
                height: 300,
                borderRadius: 14,
                background: e.bg,
                display: "grid",
                placeItems: "center",
                padding: 16,
                textAlign: "center",
                color: e.cor,
                fontFamily: e.fonte,
                fontWeight: e.peso,
                fontSize: e.tam,
                lineHeight: 1.1,
                opacity: s,
                transform: `translate(${tremor}px, ${(1 - s) * 50 + [10, -14, 22, -8, 16, -20][i]}px) rotate(${rot * s}deg) scale(${0.7 + 0.3 * s})`,
                boxShadow: "0 20px 40px #0008",
              }}
            >
              {e.txt}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1150,
          width: W,
          textAlign: "center",
          color: K.muted,
          fontSize: 36,
          fontWeight: 800,
          opacity: ease(f, 64, 10),
        }}
      >
        6 posts. 6 caras diferentes.
      </div>
      {estilos.map((_, i) => (
        <Som key={i} s="pop" em={8 + i * 6} v={0.3} />
      ))}
      <Som s="glitch" em={60} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 6: não acha o WhatsApp (loja) ===============
const Whats: React.FC = () => {
  const f = useCurrentFrame();
  const fone = useSp(0, 16);
  const rolagem = interpolate(f, [10, 40, 62, 84, 100], [0, -300, -120, -380, -380], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sai = ease(f, 112, 22);
  const duvida = spring({ frame: f - 86, fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill>
      <Titulo n="3" texto="Não acham como chamar" />
      <div
        style={{
          position: "absolute",
          top: 410,
          left: (W - 500) / 2,
          width: 500,
          height: 860,
          borderRadius: 64,
          background: "#08090C",
          border: "10px solid #23252C",
          boxShadow: "0 40px 100px #000c",
          overflow: "hidden",
          opacity: fone * (1 - sai),
          transform: `translateX(${-sai * 520}px) rotate(${-sai * 10}deg) translateY(${(1 - fone) * 60}px)`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${rolagem}px)`, padding: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30 }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, background: "#2B2F38" }} />
            <div>
              <div style={{ color: K.white, fontSize: 34, fontWeight: 800 }}>Loja da Ana</div>
              <div style={{ color: K.muted, fontSize: 24, marginTop: 6 }}>moda feminina</div>
            </div>
          </div>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 10 }}>
            <Barra w={380} h={14} />
            <Barra w={320} h={14} />
            <Barra w={250} h={14} />
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 26 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 78, height: 78, borderRadius: 39, border: "3px solid #2B2F38" }} />
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5, marginTop: 26 }}>
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} style={{ height: 136, background: ["#2B2E36", "#312F35", "#2A3134"][i % 3] }} />
            ))}
          </div>
        </div>
        {/* dedo procurando */}
        <div
          style={{
            position: "absolute",
            left: 210 + Math.sin(f / 9) * 60,
            top: 470 + Math.cos(f / 11) * 80,
            width: 74,
            height: 74,
            borderRadius: 37,
            background: "#FFFFFF33",
            border: "3px solid #FFFFFF88",
            opacity: f < 100 ? 1 : 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 300,
            left: 130,
            width: 240,
            height: 240,
            borderRadius: 120,
            background: K.card,
            border: `3px solid ${K.muted}`,
            display: "grid",
            placeItems: "center",
            opacity: duvida,
            transform: `scale(${duvida})`,
          }}
        >
          <div style={{ position: "relative" }}>
            <IconeZap size={110} cor={K.muted} />
            <div style={{ position: "absolute", right: -26, top: -30, color: K.white, fontSize: 80, fontWeight: 900 }}>?</div>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 760,
          width: W,
          textAlign: "center",
          color: K.white,
          fontSize: 60,
          fontWeight: 900,
          opacity: ease(f, 122, 12),
          transform: `scale(${0.9 + 0.1 * ease(f, 122, 12)})`,
        }}
      >
        Cliente perdido.
      </div>
      <Som s="whoosh" em={0} v={0.3} />
      <Som s="swipe" em={12} v={0.3} />
      <Som s="swipe" em={44} v={0.3} />
      <Som s="swipe" em={64} v={0.3} />
      <Som s="pop" em={86} v={0.35} />
      <Som s="whoosh" em={112} v={0.4} />
      <Som s="erro" em={122} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 7: virada ===============
const Virada: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 4, 16], [0, 0.55, 0], clamp);
  const fone = useSp(4, 15);
  const tap = 132;
  const pulso = 1 + 0.04 * Math.sin(f / 4) * (f < tap ? 1 : 0);
  const toque = ease(f, tap, 10);
  const chips = [
    { t: "Site próprio", em: 52 },
    { t: "Cara reconhecível", em: 80 },
    { t: "WhatsApp a 1 toque", em: 108 },
  ];
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 250,
          width: W,
          textAlign: "center",
          color: K.white,
          fontSize: 58,
          fontWeight: 900,
          letterSpacing: -1.5,
          opacity: ease(f, 8, 10),
        }}
      >
        Do tamanho que <span style={{ color: K.cyan }}>ela é</span>
      </div>
      {/* chips */}
      <div style={{ position: "absolute", top: 345, width: W, display: "flex", justifyContent: "center", gap: 14 }}>
        {chips.map((c, i) => {
          const s = spring({ frame: f - c.em, fps: FPS, config: { damping: 13 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: K.card,
                border: `1.5px solid ${K.cyan}55`,
                borderRadius: 40,
                padding: "12px 20px 12px 14px",
                color: K.white,
                fontSize: 28,
                fontWeight: 800,
                opacity: s,
                transform: `scale(${0.7 + 0.3 * s})`,
              }}
            >
              <Check size={30} />
              {c.t}
            </div>
          );
        })}
      </div>
      {/* celular com o site */}
      <div
        style={{
          position: "absolute",
          top: 450,
          left: (W - 500) / 2,
          width: 500,
          height: 860,
          borderRadius: 64,
          background: K.card,
          border: `10px solid #23252C`,
          boxShadow: `0 0 80px ${K.cyan}33, 0 40px 100px #000c`,
          overflow: "hidden",
          opacity: fone,
          transform: `translateY(${(1 - fone) * 80}px) scale(${0.9 + 0.1 * fone})`,
        }}
      >
        <div style={{ padding: "40px 30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: K.cyan, boxShadow: `0 0 12px ${K.cyan}` }} />
            <div style={{ color: K.white, fontSize: 30, fontWeight: 900 }}>Sua Empresa</div>
          </div>
          <div style={{ marginTop: 44, color: K.white, fontSize: 48, fontWeight: 900, lineHeight: 1.05, letterSpacing: -1 }}>
            O melhor
            <br />
            da cidade,
            <br />
            <span style={{ color: K.cyan }}>agora online.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 22 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Estrela key={i} size={26} prog={1} fill={1} />
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 30 }}>
            {[0, 1, 2, 3].map((i) => {
              const s = ease(f, 20 + i * 6, 10);
              return (
                <div key={i} style={{ height: 120, borderRadius: 18, background: K.card2, border: `1.5px solid ${K.cyan}33`, padding: 16, opacity: s, transform: `translateY(${(1 - s) * 20}px)` }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: `${K.cyan}33` }} />
                  <Barra w={120} h={12} style={{ marginTop: 16 }} cor="#FFFFFF22" />
                </div>
              );
            })}
          </div>
          {/* botão WhatsApp */}
          <div
            style={{
              marginTop: 34,
              height: 100,
              borderRadius: 50,
              background: K.lime,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              color: K.bg,
              fontSize: 32,
              fontWeight: 900,
              transform: `scale(${pulso * (1 - 0.05 * Math.sin(Math.PI * Math.min(1, toque)))})`,
              boxShadow: `0 0 ${30 + 30 * toque}px ${K.lime}66`,
            }}
          >
            {toque > 0.6 ? <Check size={44} cor={K.bg} /> : <IconeZap size={44} cor={K.bg} />}
            {toque > 0.6 ? "Conversa aberta" : "Chamar no WhatsApp"}
          </div>
        </div>
        {/* toque */}
        <div
          style={{
            position: "absolute",
            left: 240 - 60 * toque,
            top: 760 - 60 * toque,
            width: 20 + 120 * toque,
            height: 20 + 120 * toque,
            borderRadius: 999,
            border: `4px solid ${K.white}`,
            opacity: f >= tap ? 1 - toque : 0,
          }}
        />
      </div>
      <AbsoluteFill style={{ background: K.cyan, opacity: flash }} />
      <Som s="shimmer" em={0} v={0.45} />
      <Som s="whoosh" em={4} v={0.4} />
      {[0, 1, 2, 3].map((i) => (
        <Som key={i} s="tick" em={20 + i * 6} v={0.15} />
      ))}
      {chips.map((c, i) => (
        <Som key={`c${i}`} s="check" em={c.em} v={0.3} />
      ))}
      <Som s="tap" em={tap} v={0.6} />
      <Som s="ding" em={tap + 4} v={0.3} />
    </AbsoluteFill>
  );
};

// =============== CENA 8: prova social ===============
const Prova: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Card brilho style={{ left: 90, top: 520, width: 900, height: 520 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 100 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const st = 6 + i * 7;
            const prog = ease(f, st, 9);
            const fill = ease(f, st + 6, 6);
            const s = 0.85 + 0.15 * spring({ frame: f - st - 6, fps: FPS, config: { damping: 9 } });
            return (
              <div key={i} style={{ transform: `scale(${s})` }}>
                <Estrela size={140} prog={prog} fill={fill} />
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 64,
            textAlign: "center",
            color: K.white,
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: 4,
            opacity: ease(f, 44, 10),
            transform: `translateY(${(1 - ease(f, 44, 10)) * 20}px)`,
          }}
        >
          100% NO GOOGLE
        </div>
      </Card>
      {[0, 1, 2, 3, 4].map((i) => (
        <Som key={i} s="estrela" em={12 + i * 7} v={0.35} />
      ))}
      <Som s="impact" em={44} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== CENA 9: pergunta ===============
const Pergunta: React.FC<{ fala: string; dur: number }> = ({ fala, dur }) => {
  const f = useCurrentFrame();
  const ws = tempos(fala, 4, dur - 30);
  const linhas = [ws.slice(0, 4), ws.slice(4, 9), ws.slice(9)];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 80, width: W - 160, textAlign: "center", fontWeight: 900, letterSpacing: -2 }}>
        {linhas.map((l, li) => (
          <div key={li} style={{ fontSize: li === 0 ? 54 : li === 1 ? 92 : 118, color: li === 0 ? K.muted : K.white, marginTop: li ? 24 : 0, lineHeight: 1.04 }}>
            {l.map((w, i) => {
              const p = interpolate(f, [w.t, w.t + 6], [0, 1], clamp);
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    marginRight: 20,
                    opacity: p,
                    transform: `translateY(${(1 - p) * 20}px)`,
                    color: w.destaque ? K.cyan : undefined,
                    textShadow: w.destaque ? `0 0 40px ${K.cyan}55` : undefined,
                  }}
                >
                  {w.w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <Som s="whoosh" em={0} v={0.3} />
      <Som s="glint" em={ws[9].t} v={0.4} />
    </AbsoluteFill>
  );
};

// =============== CENA 10: CTA ===============
const Cta: React.FC<{ fala: string; dur: number }> = ({ fala, dur }) => {
  const f = useCurrentFrame();
  const ws = tempos(fala, 4, dur - 46);
  const tSite = ws[1].t;
  const s1 = spring({ frame: f - ws[0].t, fps: FPS, config: { damping: 14 } });
  const sSite = spring({ frame: f - tSite, fps: FPS, config: { damping: 9 } });
  const resto = ws.slice(2, 10);
  const tGar = ws[10].t;
  const sGar = spring({ frame: f - tGar, fps: FPS, config: { damping: 12 } });
  const logo = ease(f, dur - 40, 14);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 430, width: W, textAlign: "center" }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: K.white, opacity: s1 }}>Comenta</div>
        <div
          style={{
            display: "inline-block",
            marginTop: 20,
            padding: "18px 64px",
            borderRadius: 34,
            border: `4px solid ${K.cyan}`,
            background: `${K.cyan}14`,
            color: K.cyan,
            fontSize: 150,
            fontWeight: 900,
            letterSpacing: 8,
            lineHeight: 1.05,
            transform: `scale(${sSite})`,
            boxShadow: `0 0 60px ${K.cyan}44, inset 0 0 40px ${K.cyan}22`,
          }}
        >
          SITE
        </div>
        <div style={{ marginTop: 40, fontSize: 56, fontWeight: 900, color: K.white, lineHeight: 1.18, letterSpacing: -1 }}>
          {[resto.slice(0, 4), resto.slice(4)].map((l, li) => (
            <div key={li}>
              {l.map((w, i) => {
                const p = interpolate(f, [w.t, w.t + 6], [0, 1], clamp);
                return (
                  <span key={i} style={{ display: "inline-block", margin: "0 7px", opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
                    {w.w}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 50,
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "18px 34px",
            borderRadius: 50,
            border: `2.5px solid ${K.lime}`,
            color: K.lime,
            fontSize: 40,
            fontWeight: 900,
            opacity: sGar,
            transform: `scale(${0.8 + 0.2 * sGar})`,
          }}
        >
          <svg width={44} height={44} viewBox="0 0 24 24">
            <path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill="none" stroke={K.lime} strokeWidth={2} />
            <path d="M8.2 12.2l2.6 2.6 5-5.2" fill="none" stroke={K.lime} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Garantia de 7 dias
        </div>
      </div>
      <div style={{ opacity: logo }}>
        <Assinatura larg={300} top={1380} op={1} />
      </div>
      <Som s="whoosh" em={ws[0].t} v={0.3} />
      <Som s="impact" em={tSite} v={0.5} />
      <Som s="check" em={tGar} v={0.4} />
      <Som s="glint" em={dur - 40} v={0.35} />
    </AbsoluteFill>
  );
};

// =============== Montagem ===============
const Transicao: React.FC<{ dur: number; fim?: boolean; children: React.ReactNode }> = ({ dur, fim, children }) => {
  const f = useCurrentFrame();
  const entra = ease(f, 0, 8);
  const sai = fim ? 0 : interpolate(f, [dur - 8, dur], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: Math.min(entra, 1 - sai), transform: `scale(${1 + 0.03 * sai})` }}>{children}</AbsoluteFill>;
};

export const ReelPresencaVideo: React.FC = () => {
  useFonts();
  let t = 0;
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>
      <Circuitos />
      {CENAS.map((c, i) => {
        const from = t;
        t += c.dur;
        const conteudo = (() => {
          switch (c.id) {
            case "gancho": return <Gancho />;
            case "contraste": return <Contraste dur={c.dur} />;
            case "sinais": return <Sinais />;
            case "busca": return <Busca />;
            case "posts": return <Posts />;
            case "whats": return <Whats />;
            case "virada": return <Virada />;
            case "prova": return <Prova />;
            case "pergunta": return <Pergunta fala={c.fala} dur={c.dur} />;
            default: return <Cta fala={c.fala} dur={c.dur} />;
          }
        })();
        return (
          <Sequence key={c.id} from={from} durationInFrames={c.dur}>
            {i === 0 ? <AbsoluteFill>{conteudo}</AbsoluteFill> : <Transicao dur={c.dur} fim={i === CENAS.length - 1}>{conteudo}</Transicao>}
            {c.legenda && <Legenda fala={c.fala} de={4} ate={c.dur - 12} />}
          </Sequence>
        );
      })}
      {/* assinatura discreta (some no CTA, onde a logo aparece maior) */}
      <Sequence durationInFrames={TOTAL - CENAS[CENAS.length - 1].dur}>
        <Assinatura larg={210} top={130} op={0.85} />
      </Sequence>
    </AbsoluteFill>
  );
};

// =============== Capa ===============
export const CapaPresenca: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>
      <Circuitos />
      <div style={{ position: "absolute", top: 500, width: W, textAlign: "center", fontWeight: 900, letterSpacing: -4, lineHeight: 1.0 }}>
        <div style={{ fontSize: 118, color: K.white }}>Sua empresa</div>
        <div style={{ fontSize: 118, color: K.white }}>é boa.</div>
        <div style={{ fontSize: 76, color: K.muted, marginTop: 70, letterSpacing: -2 }}>Mas no celular…</div>
        <div style={{ fontSize: 132, color: K.cyan, marginTop: 14, textShadow: `0 0 60px ${K.cyan}55` }}>
          ninguém
          <br />
          vê isso.
        </div>
      </div>
      <Assinatura larg={240} top={1440} op={0.9} />
    </AbsoluteFill>
  );
};

export const PresencaComp: React.FC = () => (
  <>
    <Composition id="ReelPresenca" component={ReelPresencaVideo} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Still id="CapaPresenca" component={CapaPresenca} width={1080} height={1920} />
  </>
);
