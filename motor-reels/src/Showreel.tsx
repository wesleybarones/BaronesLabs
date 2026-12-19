import React from "react";
import {
  OffthreadVideo,
  Still,
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, Fundo, useFonts } from "./Composition";

// Showreel BaronesLabs: gancho hipnótico (lápis sendo apontado) + cartelas rápidas + logo.
const FPS = 30;
const HOOK = 210;
const CARTELA = 27;
const LOGO = 75;

const CARTELAS: { texto: string; claro: boolean; destaque?: string }[] = [
  { texto: "Precisa de um site?", claro: true },
  { texto: "Landing page", claro: false },
  { texto: "Site institucional", claro: true },
  { texto: "Pronto em 48h", claro: false, destaque: "48h" },
  { texto: "Chama na DM\nbora começar", claro: true },
];

export const ShowreelComp = () => (
  <Composition
    id="Showreel"
    component={Showreel}
    durationInFrames={HOOK + CARTELA * CARTELAS.length + LOGO}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

const useFonteFina = () => {
  const [h] = React.useState(() => delayRender("fonte fina"));
  React.useEffect(() => {
    const f = new FontFace("InterDisplay", `url(${staticFile("InterDisplay-Light.otf")})`, { weight: "300" });
    f.load().then((l) => {
      document.fonts.add(l);
      continueRender(h);
    });
  }, [h]);
};

const Som: React.FC<{ nome: string; em: number; volume?: number }> = ({ nome, em, volume = 0.5 }) => (
  <Sequence from={em} layout="none">
    <Audio src={staticFile(`sfx/${nome}.wav`)} volume={volume} />
  </Sequence>
);

// ---------- Lápis ----------
const CX = 540;
const PW = 240;
const VERM = ["#7A0A1C", "#C8102E", "#FF4D5E", "#E3243F", "#A50D25"];

// número pseudoaleatório estável
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const STROKES = [70, 92, 114, 136, 158, 180]; // frame de cada passada da lâmina
const DESCE = 22; // frames da passada para baixo

const Lapis: React.FC<{ yB: number; s: number; giro: number }> = ({ yB, s, giro }) => {
  const CH = 40 + s * 300; // altura do cone
  const th = (PW / 2) * (1 - s) * 0.82 + 4; // meia-largura na ponta
  const gr = PW * 0.12; // raio do grafite
  const yT = yB + CH;
  // onde o cone fica mais fino que o grafite
  const tg = Math.min(1, Math.max(0, (PW / 2 - gr) / (PW / 2 - th)));
  const yG = yB + CH * tg;
  // faixas do corpo (giro desloca as faces)
  const faces = [0, 1, 2].map((i) => VERM[(i + giro) % VERM.length]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="madeira" x1="0" x2="1">
          <stop offset="0" stopColor="#B98A5E" />
          <stop offset="0.45" stopColor="#F2D3A8" />
          <stop offset="1" stopColor="#C99A6C" />
        </linearGradient>
        <linearGradient id="grafite" x1="0" x2="1">
          <stop offset="0" stopColor="#1a1a1f" />
          <stop offset="0.5" stopColor="#5a5d68" />
          <stop offset="1" stopColor="#22232a" />
        </linearGradient>
        <filter id="neonL">
          <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor={C.cyan} floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter="url(#neonL)">
        {/* corpo com 3 faces */}
        {faces.map((cor, i) => (
          <rect key={i} x={CX - PW / 2 + (i * PW) / 3} y={yB - 2200} width={PW / 3 + 1} height={2200} fill={cor} />
        ))}
        <rect x={CX - PW / 2 + PW / 3 - 1} y={yB - 2200} width={3} height={2200} fill="#ffffff22" />
        <rect x={CX - PW / 2 + (2 * PW) / 3 - 1} y={yB - 2200} width={3} height={2200} fill="#00000033" />
        {/* marca no lápis */}
        <text
          x={0}
          y={0}
          transform={`translate(${CX + 12} ${yB - 260}) rotate(-90)`}
          fill="#F6D27A"
          fontFamily="Inter"
          fontWeight={900}
          fontSize={34}
          letterSpacing={10}
          opacity={giro % 3 === 0 ? 0.95 : 0.35}
        >
          BARONESLABS
        </text>
        {/* cone de madeira */}
        <polygon points={`${CX - PW / 2},${yB} ${CX + PW / 2},${yB} ${CX + th},${yT} ${CX - th},${yT}`} fill="url(#madeira)" />
        {/* veios */}
        {[-0.6, -0.25, 0.15, 0.5].map((k, i) => (
          <line key={i} x1={CX + (k * PW) / 2} y1={yB + 6} x2={CX + k * th} y2={yT - 4} stroke="#9c7046" strokeWidth={2} opacity={0.35} />
        ))}
        {/* borda ondulada da tinta */}
        <path
          d={`M${CX - PW / 2} ${yB - 2} Q ${CX - PW / 3} ${yB + 26} ${CX - PW / 6} ${yB - 2} Q ${CX} ${yB + 26} ${CX + PW / 6} ${yB - 2} Q ${CX + PW / 3} ${yB + 26} ${CX + PW / 2} ${yB - 2} Z`}
          fill={faces[1]}
        />
        {/* grafite */}
        {th < gr ? (
          <polygon points={`${CX - gr},${yG} ${CX + gr},${yG} ${CX + th},${yT} ${CX - th},${yT}`} fill="url(#grafite)" />
        ) : (
          <rect x={CX - gr} y={yT - 8} width={gr * 2} height={8} fill="url(#grafite)" />
        )}
      </g>
    </svg>
  );
};

// ---------- Lâmina ----------
const Lamina: React.FC<{ x: number; y: number; ang: number }> = ({ x, y, ang }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="aco" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.25" stopColor="#C9D0DC" />
        <stop offset="0.7" stopColor="#7C8597" />
        <stop offset="1" stopColor="#4A5163" />
      </linearGradient>
      <filter id="neonM">
        <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={C.magenta} floodOpacity="0.5" />
      </filter>
    </defs>
    {/* a aresta afiada é o lado de cima (eixo x local), apontando para cima */}
    <g transform={`translate(${x} ${y}) rotate(${ang})`} filter="url(#neonM)">
      <polygon points="-60,0 520,0 470,-125 -60,-125" fill="url(#aco)" />
      <line x1="-60" y1="-2" x2="520" y2="-2" stroke="#ffffff" strokeWidth="5" />
      <line x1="-60" y1="-30" x2="508" y2="-30" stroke="#ffffff55" strokeWidth="2" />
      <circle cx="180" cy="-78" r="15" fill="#3a4050" />
      <circle cx="380" cy="-78" r="15" fill="#3a4050" />
    </g>
  </svg>
);

// ---------- Raspa ----------
const Raspa: React.FC<{ i: number; t: number; x0: number; y0: number }> = ({ i, t, x0, y0 }) => {
  if (t < 0) return null;
  const vx = 5 + rnd(i) * 7;
  const vy = -6 - rnd(i, 2) * 5;
  const x = x0 + vx * t;
  const y = y0 + vy * t + 0.55 * t * t;
  const rot = (rnd(i, 3) - 0.5) * 40 + t * (6 + rnd(i, 4) * 8);
  const cresce = Math.min(1, t / 8);
  const op = interpolate(t, [0, 40, 70], [1, 1, 0], { extrapolateRight: "clamp" });
  const pts = (off: number) =>
    Array.from({ length: 24 })
      .map((_, k) => {
        const a = (k / 23) * Math.PI * 1.7 * cresce;
        const r = (70 - k * 1.8 + off) * (0.6 + rnd(i, 5) * 0.5);
        return `${k ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`;
      })
      .join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <path d={pts(0)} stroke="#F0CFA0" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d={pts(9)} stroke={VERM[1 + (i % 3)]} strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Brilho: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${s * 30})`} opacity={Math.min(1, s * 1.5)}>
      <path d="M0 -110 L14 -14 L110 0 L14 14 L0 110 L-14 14 L-110 0 L-14 -14 Z" fill="#fff" style={{ filter: `drop-shadow(0 0 20px ${C.cyan}) drop-shadow(0 0 50px ${C.cyan})` }} />
    </g>
  </svg>
);

// ---------- Cena 1: gancho ----------
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const desce = spring({ frame, fps, config: { damping: 18, mass: 1.4 } });
  const yB = interpolate(desce, [0, 1], [-500, 840]);

  // quantas passadas já terminaram e quanto da atual foi feita
  let s = 0.06;
  let giro = 0;
  let empurra = 0; // deslocamento da lâmina ao longo da aresta
  STROKES.forEach((f0, k) => {
    const p = interpolate(frame, [f0, f0 + DESCE * 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    s += p * ((1 - 0.06) / STROKES.length);
    if (frame >= f0 + DESCE) giro = k + 1;
    if (frame >= f0 && frame < f0 + DESCE) {
      const q = (frame - f0) / DESCE;
      empurra = q < 0.45 ? interpolate(q, [0, 0.45], [-70, 90]) : interpolate(q, [0.45, 1], [90, -70]);
    }
  });
  if (frame < STROKES[0]) empurra = -70;

  // lâmina: sobe de baixo e encosta no lado direito do cone
  const CH = 40 + s * 300;
  const th = (PW / 2) * (1 - s) * 0.82 + 4;
  const ax = CX + PW / 2;
  const ay = yB;
  const bx = CX + th;
  const by = yB + CH;
  const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI; // direção da aresta do cone
  const sobe = spring({ frame: frame - 34, fps, config: { damping: 16 } });
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const rad = (ang * Math.PI) / 180;
  // a lâmina fica do lado de fora do cone (normal para a direita)
  const nx = Math.sin(rad);
  const ny = -Math.cos(rad);
  const off = interpolate(sobe, [0, 1], [900, 0]);
  // a aresta da lâmina fica em cima da lateral do cone e passa da ponta
  const lx = mx + Math.cos(rad) * (empurra - 110) + nx * 2 + off * 0.25;
  const ly = my + Math.sin(rad) * (empurra - 110) + ny * 2 + off;

  // câmera aproxima devagar
  const zoom = interpolate(frame, [0, HOOK], [1, 1.16]);
  const brilho = spring({ frame: frame - 192, fps, config: { damping: 9 } });

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #1a2140 0%, #07090F 60%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${CX}px ${yB + CH}px` }}>
        <Lapis yB={yB} s={Math.min(1, s)} giro={giro} />
        <Lamina x={lx} y={ly} ang={ang} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {STROKES.map((f0, k) =>
            [0, 1].map((j) => (
              <Raspa key={`${k}-${j}`} i={k * 2 + j} t={frame - f0 - 4 - j * 3} x0={mx + 10} y0={my + 20 * j} />
            )),
          )}
          {/* pó de grafite */}
          {STROKES.map((f0, k) =>
            Array.from({ length: 6 }).map((_, d) => {
              const t = frame - f0 - 6;
              if (t < 0 || t > 60) return null;
              const i = k * 10 + d;
              return (
                <circle
                  key={i}
                  cx={bx + 10 + (rnd(i) * 6 + 2) * t}
                  cy={by - 30 + -4 * t + 0.4 * t * t * (0.8 + rnd(i, 2))}
                  r={2 + rnd(i, 3) * 3}
                  fill="#8a8f9e"
                  opacity={1 - t / 60}
                />
              );
            }),
          )}
        </svg>
        {frame > 188 && <Brilho x={CX} y={yB + CH} s={brilho} />}
      </AbsoluteFill>
      {STROKES.map((f0) => (
        <Som key={f0} nome="scrape" em={f0} volume={0.55} />
      ))}
      <Som nome="whoosh" em={0} volume={0.4} />
      <Som nome="whoosh" em={36} volume={0.3} />
      <Som nome="glint" em={192} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------- Cena 2: cartelas ----------
const Cartela: React.FC<{ c: (typeof CARTELAS)[number] }> = ({ c }) => {
  const frame = useCurrentFrame();
  const esc = interpolate(frame, [0, CARTELA], [1.04, 1], { extrapolateRight: "clamp" });
  const partes = c.destaque ? c.texto.split(c.destaque) : [c.texto];
  return (
    <AbsoluteFill
      style={{
        background: c.claro ? "#F4F6FF" : C.bg,
        color: c.claro ? C.bg : C.white,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontFamily: "InterDisplay", fontWeight: 300, fontSize: 104, lineHeight: 1.15, textAlign: "center",
          whiteSpace: "pre-line", letterSpacing: -1, transform: `scale(${esc})`, padding: 90,
        }}
      >
        {partes[0]}
        {c.destaque && (
          <span style={{ color: C.cyan, fontWeight: 300, textShadow: `0 0 30px ${C.cyan}aa` }}>{c.destaque}</span>
        )}
        {partes[1]}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cena 3: logo ----------
const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  const s2 = spring({ frame: frame - 12, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: C.bg, justifyContent: "center", alignItems: "center" }}>
      <Img src={staticFile("barones-labs-logo-transparente.png")} style={{ width: 820, opacity: s, transform: `scale(${0.85 + s * 0.15})` }} />
      <div style={{ marginTop: 60, fontFamily: "InterDisplay", fontWeight: 300, fontSize: 52, color: C.white, opacity: s2 }}>
        Sites em 48h · Niterói-RJ
      </div>
      <div style={{ marginTop: 22, fontFamily: "Inter", fontWeight: 700, fontSize: 44, color: C.cyan, opacity: s2 }}>@wesleybarones</div>
    </AbsoluteFill>
  );
};

export const Showreel: React.FC = () => {
  useFonts();
  useFonteFina();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={HOOK}>
        <Gancho />
      </Sequence>
      {CARTELAS.map((c, i) => (
        <Sequence key={i} from={HOOK + i * CARTELA} durationInFrames={CARTELA}>
          <Cartela c={c} />
          <Som nome="tick" em={0} volume={0.6} />
        </Sequence>
      ))}
      <Sequence from={HOOK + CARTELAS.length * CARTELA} durationInFrames={LOGO}>
        <Logo />
        <Som nome="impact" em={0} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- Versão com o gancho original (vídeo autorizado) ----------
// Cortes do vídeo de referência (em frames, 30fps): as cartelas entram exatamente
// nos mesmos pontos, para casar com a trilha original.
const CORTES = [244, 277, 309, 340, 370, 399];
const FIM = 445;

export const ShowreelOriginalComp = () => (
  <Composition id="ShowreelOriginal" component={ShowreelOriginal} durationInFrames={FIM} fps={FPS} width={1080} height={1920} />
);

export const ShowreelOriginal: React.FC = () => {
  useFonts();
  useFonteFina();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("ref-dreampixel.mp4")} />
      <Sequence durationInFrames={CORTES[0]}>
        <OffthreadVideo src={staticFile("ref-dreampixel.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
      {CARTELAS.map((c, i) => (
        <Sequence key={i} from={CORTES[i]} durationInFrames={CORTES[i + 1] - CORTES[i]}>
          <Cartela c={c} />
        </Sequence>
      ))}
      <Sequence from={CORTES[5]} durationInFrames={FIM - CORTES[5]}>
        <Logo />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- Capa do showreel (identidade BaronesLabs) ----------
const Capa: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif", color: C.white }}>
      <Fundo />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        {/* etiqueta */}
        <div
          style={{
            display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 28px",
            border: `2px solid ${C.cyan}66`, borderRadius: 999, color: C.cyan,
            fontSize: 30, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase",
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 6, background: C.yellow, boxShadow: `0 0 14px ${C.yellow}` }} />
          BaronesLabs · Sites em 48h
        </div>
        {/* título */}
        <div style={{ marginTop: 40, fontSize: 116, fontWeight: 900, lineHeight: 1.02, textAlign: "center" }}>
          Precisa de
          <br />
          um{" "}
          <span style={{ color: C.cyan, textShadow: `0 0 40px ${C.cyan}88, 5px 5px 0 ${C.magenta}` }}>site?</span>
        </div>
        {/* imagem do gancho em moldura neon */}
        <div
          style={{
            marginTop: 56, width: 620, height: 730, borderRadius: 48, overflow: "hidden", position: "relative",
            border: `4px solid ${C.cyan}`, boxShadow: `0 0 50px ${C.cyan}77, 0 0 0 10px ${C.bg}, 0 0 0 13px ${C.magenta}66`,
          }}
        >
          <Img src={staticFile("capa-showreel-frame.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 62%" }} />
        </div>
        {/* assinatura */}
        <div style={{ marginTop: 44, display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700, color: C.muted }}>
          <Img src={staticFile("barones-labs-icone-transparente.png")} style={{ width: 64, height: 64 }} />
          @wesleybarones
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CapaShowreelComp = () => <Still id="CapaShowreel" component={Capa} width={1080} height={1920} />;
