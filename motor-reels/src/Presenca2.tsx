import React from "react";
import { AbsoluteFill, Composition, Easing, Sequence, Still, interpolate, spring, useCurrentFrame } from "remotion";
import { useFonts } from "./Composition";
import { Assinatura, Check, Circuitos, Estrela, IconeZap, K, Lupa, Som, clamp, ease } from "./Presenca";

// Versão 2: tipografia cinética (uma palavra-chave por vez), card "Sua Empresa" como fio condutor,
// transições com rastro de movimento. Identidade BaronesLabs.
const FPS = 30;
const W = 1080;

export const CENAS2 = [
  { id: "boa", dur: 78, fala: "Sua empresa é boa." },
  { id: "pequena", dur: 72, fala: "Mas no celular, ela parece pequena." },
  { id: "mesma", dur: 96, fala: "Na vida real, agenda cheia. No celular, parece outra empresa." },
  { id: "pior", dur: 54, fala: "E o pior?" },
  { id: "perdendo", dur: 96, fala: "O cliente novo vai parar no concorrente." },
  { id: "tres", dur: 60, fala: "Três sinais de que isso está acontecendo:" },
  { id: "s1", dur: 150, fala: "Um: pesquisam barbearia perto de mim… e a sua não aparece." },
  { id: "s2", dur: 156, fala: "Dois: cada post da clínica parece de uma empresa diferente." },
  { id: "s3", dur: 150, fala: "Três: o cliente procura o WhatsApp da loja, não acha… e desiste." },
  { id: "virada", dur: 195, fala: "Agora imagina sua empresa do tamanho que ela é: site próprio, cara única e WhatsApp a um toque. Cem por cento no Google." },
  { id: "sincero", dur: 108, fala: "Seja sincero: um cliente novo confiaria em você?" },
  { id: "cta", dur: 129, fala: "Comenta SITE que eu te mostro como ficaria o seu. Com garantia de 7 dias." },
];
export const TOTAL2 = CENAS2.reduce((a, c) => a + c.dur, 0);

// ---------- rastro de movimento (blur direcional) ----------
let mbSeq = 0;
const Rastro: React.FC<{ v: number; horizontal?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ v, horizontal, children, style }) => {
  const [id] = React.useState(() => `mb${mbSeq++}`);
  const a = Math.min(60, Math.abs(v));
  return (
    <div style={{ ...style, filter: a > 0.5 ? `url(#${id})` : undefined }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation={horizontal ? `${a} 0` : `0 ${a}`} />
        </filter>
      </svg>
      {children}
    </div>
  );
};

// entra de baixo com rastro, sai pra cima com rastro (estilo "whip")
const Whip: React.FC<{ dur: number; fim?: boolean; children: React.ReactNode }> = ({ dur, fim, children }) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [0, 9], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = fim ? 0 : interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const y = e * 420 - s * 520;
  const v = e * 45 + s * 55;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1 - e * 0.8, 1 - s * 0.7) }}>
      <Rastro v={v} style={{ position: "absolute", inset: 0, transform: `translateY(${y}px)` }}>
        {children}
      </Rastro>
    </AbsoluteFill>
  );
};

// ---------- peças ----------
const Loja: React.FC<{ size?: number; cor?: string; brilho?: boolean }> = ({ size = 80, cor = K.cyan, brilho }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{ filter: brilho ? `drop-shadow(0 0 10px ${cor})` : undefined }}>
    <path d="M6 18 L10 8 H38 L42 18" fill="none" stroke={cor} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M6 18 q4.5 5 9 0 q4.5 5 9 0 q4.5 5 9 0 q4.5 5 9 0" fill="none" stroke={cor} strokeWidth={2.6} />
    <path d="M9 22 V41 H39 V22" fill="none" stroke={cor} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M20 41 V30 H28 V41" fill="none" stroke={cor} strokeWidth={2.6} />
  </svg>
);

const EmpresaCard: React.FC<{
  nome?: string;
  sub?: string;
  estrelas?: number; // quantas acesas
  apagado?: number; // 0..1
  destaque?: boolean;
  botao?: string;
  botaoCor?: string;
  largura?: number;
  zap?: boolean;
}> = ({ nome = "Sua Empresa", sub, estrelas = 5, apagado = 0, destaque, botao = "Visitar", botaoCor, largura = 820, zap }) => (
  <div
    style={{
      width: largura,
      height: 170,
      borderRadius: 34,
      background: K.card,
      border: `2px solid ${destaque ? K.cyan + "AA" : "#FFFFFF14"}`,
      boxShadow: destaque ? `0 0 70px ${K.cyan}44, 0 30px 70px #000a` : "0 30px 70px #000a",
      display: "flex",
      alignItems: "center",
      gap: 28,
      padding: "0 32px",
      filter: `grayscale(${apagado})`,
      opacity: 1 - apagado * 0.35,
    }}
  >
    <div style={{ width: 112, height: 112, borderRadius: 26, background: K.card2, display: "grid", placeItems: "center", border: `1.5px solid ${K.cyan}33` }}>
      <Loja size={76} brilho={destaque} cor={apagado > 0.5 ? K.muted : K.cyan} />
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ color: K.white, fontSize: 44, fontWeight: 900, letterSpacing: -1 }}>{nome}</div>
      {sub ? (
        <div style={{ color: K.muted, fontSize: 30, fontWeight: 700, marginTop: 6 }}>{sub}</div>
      ) : (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Estrela key={i} size={34} prog={1} fill={Math.max(0, Math.min(1, estrelas - i))} />
          ))}
        </div>
      )}
    </div>
    <div
      style={{
        padding: "16px 28px",
        borderRadius: 40,
        background: botaoCor ?? "#FFFFFF14",
        color: botaoCor ? K.bg : K.white,
        fontSize: 28,
        fontWeight: 900,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      {zap && <IconeZap size={34} cor={K.bg} />}
      {botao}
    </div>
  </div>
);

const Centro: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, width: W, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);

// palavra-chave gigante com entrada elástica + rastro
const Palavra: React.FC<{ txt: string; em?: number; size?: number; cor?: string; peso?: number }> = ({ txt, em = 0, size = 170, cor = K.cyan, peso = 900 }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f - em, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const v = interpolate(f - em, [0, 6], [40, 0], clamp);
  if (f < em) return null;
  return (
    <Rastro v={v}>
      <div
        style={{
          fontSize: size,
          fontWeight: peso,
          color: cor,
          letterSpacing: -size * 0.035,
          lineHeight: 1,
          textAlign: "center",
          transform: `translateY(${(1 - s) * 80}px) scale(${0.85 + 0.15 * s})`,
          opacity: Math.min(1, s * 1.4),
          textShadow: cor === K.cyan ? `0 0 60px ${K.cyan}66` : "0 10px 40px #000c",
        }}
      >
        {txt}
      </div>
    </Rastro>
  );
};

const Cabecalho: React.FC<{ n: string; titulo: string }> = ({ n, titulo }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 14 } });
  const t = ease(f, 8, 10);
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 130,
        width: 820,
        height: 130,
        borderRadius: 32,
        background: K.card,
        border: `2px solid ${K.cyan}55`,
        boxShadow: `0 0 50px ${K.cyan}22`,
        display: "flex",
        alignItems: "center",
        gap: 26,
        padding: "0 22px",
        transform: `scale(${0.9 + 0.1 * s})`,
        opacity: s,
      }}
    >
      <div style={{ width: 90, height: 90, borderRadius: 22, background: K.cyan, color: K.bg, fontSize: 60, fontWeight: 900, display: "grid", placeItems: "center" }}>{n}</div>
      <div style={{ color: K.white, fontSize: 56, fontWeight: 900, letterSpacing: -1.5, opacity: t, transform: `translateX(${(1 - t) * 30}px)` }}>{titulo}</div>
    </div>
  );
};

// =============== cenas ===============
const Boa: React.FC = () => {
  const f = useCurrentFrame();
  const card = spring({ frame: f - 14, fps: FPS, config: { damping: 14 } });
  const est = interpolate(f, [22, 46], [0, 5], clamp);
  return (
    <AbsoluteFill>
      <Centro top={560}>
        <div style={{ fontSize: 76, fontWeight: 900, color: K.white, letterSpacing: -2, opacity: ease(f, 0, 5) }}>Sua empresa é</div>
        <Palavra txt="boa." em={4} size={250} />
      </Centro>
      <Centro top={1020} style={{ opacity: card, transform: `translateY(${(1 - card) * 60}px)` }}>
        <EmpresaCard estrelas={est} destaque={est > 4.9} />
      </Centro>
      <Som s="impact" em={4} v={0.55} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Som key={i} s="estrela" em={22 + i * 5} v={0.3} />
      ))}
    </AbsoluteFill>
  );
};

const Pequena: React.FC = () => {
  const f = useCurrentFrame();
  const cai = ease(f, 8, 18);
  return (
    <AbsoluteFill>
      <Centro top={520} style={{ transform: `scale(${1 - 0.12 * cai})` }}>
        <EmpresaCard estrelas={5 - 4 * cai} apagado={cai} />
      </Centro>
      <Centro top={830}>
        <div style={{ fontSize: 70, fontWeight: 900, color: K.white, letterSpacing: -2, opacity: ease(f, 14, 6) }}>Mas no celular,</div>
        <div style={{ height: 14 }} />
        <Palavra txt="parece" em={24} size={150} cor={K.white} />
        <Palavra txt="pequena." em={32} size={170} />
      </Centro>
      <Som s="erro" em={10} v={0.35} />
      <Som s="glint" em={32} v={0.3} />
    </AbsoluteFill>
  );
};

const Mesma: React.FC = () => {
  const f = useCurrentFrame();
  const L = spring({ frame: f - 4, fps: FPS, config: { damping: 14 } });
  const R = spring({ frame: f - 30, fps: FPS, config: { damping: 14 } });
  const vR = interpolate(f - 30, [0, 8], [35, 0], clamp);
  const lado = (rot: number, s: number) => ({ transform: `translateY(${(1 - s) * 80}px) rotate(${rot * s}deg)`, opacity: s });
  return (
    <AbsoluteFill>
      <Centro top={300}>
        <div style={{ fontSize: 72, fontWeight: 900, color: K.white, letterSpacing: -2 }}>A mesma empresa</div>
      </Centro>
      <div style={{ position: "absolute", top: 480, left: 90, width: 900, display: "flex", justifyContent: "space-between" }}>
        <div style={{ width: 420, height: 600, borderRadius: 40, background: K.card, border: `2px solid ${K.cyan}88`, boxShadow: `0 0 80px ${K.cyan}33`, ...lado(-3, L), display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40 }}>
          <div style={{ color: K.cyan, fontSize: 44, fontWeight: 900 }}>Na vida real</div>
          <div style={{ marginTop: 50, transform: `scale(${1 + 0.04 * Math.sin(f / 6)})` }}>
            <Loja size={230} brilho />
          </div>
          <div style={{ marginTop: 40, display: "flex", gap: 10, alignItems: "center", color: K.white, fontSize: 32, fontWeight: 800 }}>
            <Check size={36} /> Agenda cheia
          </div>
        </div>
        <Rastro v={vR} style={{ ...lado(3, R) }}>
          <div style={{ width: 420, height: 600, borderRadius: 40, background: "#111216", border: "2px solid #FFFFFF10", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40, filter: "grayscale(1)", opacity: 0.75 }}>
            <div style={{ color: K.muted, fontSize: 44, fontWeight: 900 }}>No celular</div>
            <div style={{ marginTop: 50, filter: "blur(5px)", opacity: 0.6 }}>
              <Loja size={230} cor={K.muted} />
            </div>
            <div style={{ marginTop: 40, color: K.muted, fontSize: 32, fontWeight: 800 }}>Último post: há 3 meses</div>
          </div>
        </Rastro>
      </div>
      <Som s="whoosh" em={2} v={0.35} />
      <Som s="glint" em={10} v={0.3} />
      <Som s="whoosh" em={30} v={0.35} />
      <Som s="glitch" em={38} v={0.3} />
    </AbsoluteFill>
  );
};

const Pior: React.FC = () => (
  <AbsoluteFill>
    <Centro top={700}>
      <Palavra txt="E o" em={0} size={120} cor={K.white} />
      <Palavra txt="pior?" em={8} size={260} />
    </Centro>
    <Som s="impact" em={8} v={0.5} />
  </AbsoluteFill>
);

const Perdendo: React.FC = () => {
  const f = useCurrentFrame();
  const chegadas = [14, 26, 38, 50];
  const n = chegadas.filter((c) => f >= c + 12).length;
  const conc = spring({ frame: f - 2, fps: FPS, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <Centro top={250}>
        <div style={{ fontSize: 80, fontWeight: 900, color: K.white, letterSpacing: -2 }}>O cliente novo vai</div>
        <Palavra txt="pro concorrente." em={4} size={108} />
      </Centro>
      <Centro top={560} style={{ opacity: conc, transform: `scale(${(0.9 + 0.1 * conc) * (1 + 0.03 * Math.sin(f / 3) * (n > 0 ? 1 : 0))})` }}>
        <EmpresaCard nome="Concorrente" sub={`+${n} cliente${n === 1 ? "" : "s"} hoje`} destaque botao="Abrir" />
      </Centro>
      {chegadas.map((c, i) => {
        const p = interpolate(f, [c, c + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        if (f < c || p >= 1) return null;
        const y = 1420 - p * 760;
        return (
          <Rastro key={i} v={p * 30} style={{ position: "absolute", top: y, left: 250 + (i % 2) * 120, opacity: 1 - p * 0.6, transform: `scale(${1 - 0.4 * p})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, background: K.card2, borderRadius: 26, padding: "16px 24px", border: "1.5px solid #FFFFFF18" }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: K.cyan, opacity: 0.9 }} />
              <div style={{ color: K.white, fontSize: 30, fontWeight: 800 }}>Cliente novo</div>
              <div style={{ color: K.bg, background: K.cyan, borderRadius: 20, padding: "4px 14px", fontSize: 22, fontWeight: 900 }}>procurando</div>
            </div>
          </Rastro>
        );
      })}
      <Centro top={1130} style={{ opacity: ease(f, 6, 10) }}>
        <EmpresaCard sub="Nenhum cliente novo" apagado={1} botao="Fechado" largura={760} />
      </Centro>
      {chegadas.map((c, i) => (
        <Som key={i} s="swipe" em={c} v={0.3} />
      ))}
      {chegadas.map((c, i) => (
        <Som key={`d${i}`} s="pop" em={c + 12} v={0.3} />
      ))}
    </AbsoluteFill>
  );
};

const Tres: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Centro top={330}>
        <Palavra txt="3" em={0} size={380} />
        <Palavra txt="sinais" em={6} size={110} cor={K.white} />
      </Centro>
      <Centro top={930}>
        {[1, 2, 3].map((n, i) => {
          const s = spring({ frame: f - 14 - i * 6, fps: FPS, config: { damping: 14 } });
          return (
            <div key={n} style={{ width: 700, height: 100, marginBottom: 16, borderRadius: 26, background: K.card, border: "1.5px solid #FFFFFF14", display: "flex", alignItems: "center", gap: 22, padding: "0 18px", opacity: s, transform: `translateX(${(1 - s) * -80}px)` }}>
              <div style={{ width: 68, height: 68, borderRadius: 18, background: `${K.cyan}22`, color: K.cyan, fontSize: 42, fontWeight: 900, display: "grid", placeItems: "center" }}>{n}</div>
              <div style={{ width: 380, height: 18, borderRadius: 9, background: "#FFFFFF18" }} />
            </div>
          );
        })}
      </Centro>
      <Som s="impact" em={0} v={0.5} />
      {[0, 1, 2].map((i) => (
        <Som key={i} s="tick" em={14 + i * 6} v={0.25} />
      ))}
    </AbsoluteFill>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const termo = "barbearia perto de mim";
  const n = Math.max(0, Math.min(termo.length, Math.floor((f - 12) / 1.5)));
  const busca = spring({ frame: f - 6, fps: FPS, config: { damping: 15 } });
  const sua = spring({ frame: f - 52, fps: FPS, config: { damping: 15 } });
  const conc = spring({ frame: f - 76, fps: FPS, config: { damping: 13 } });
  const vC = interpolate(f - 76, [0, 7], [40, 0], clamp);
  return (
    <AbsoluteFill>
      <Cabecalho n="1" titulo="Ser encontrado" />
      <Centro top={470} style={{ opacity: busca, transform: `translateY(${(1 - busca) * 40}px)` }}>
        <div style={{ width: 820, height: 112, borderRadius: 56, background: K.card, border: `2px solid ${K.cyan}66`, display: "flex", alignItems: "center", gap: 20, padding: "0 36px" }}>
          <Lupa size={48} cor={K.cyan} />
          <div style={{ color: K.white, fontSize: 44, fontWeight: 700 }}>
            {termo.slice(0, n)}
            <span style={{ color: K.cyan, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>|</span>
          </div>
        </div>
      </Centro>
      <Centro top={630} style={{ opacity: sua, transform: `translateY(${(1 - sua) * 40}px)` }}>
        <EmpresaCard nome="Sua Barbearia" sub="Não encontrada" apagado={1} botao="—" />
      </Centro>
      <Rastro v={vC} style={{ position: "absolute", top: 830, width: W, display: "flex", justifyContent: "center", opacity: conc, transform: `translateY(${(1 - conc) * 120}px)` }}>
        <EmpresaCard nome="Concorrente" destaque botao="Abrir" />
      </Rastro>
      <Centro top={1080}>
        <Palavra txt="invisível." em={100} size={150} />
      </Centro>
      {Array.from({ length: 11 }).map((_, i) => (
        <Som key={i} s="tecla" em={12 + i * 3} v={0.3} />
      ))}
      <Som s="erro" em={52} v={0.35} />
      <Som s="whoosh" em={76} v={0.35} />
      <Som s="glint" em={82} v={0.3} />
      <Som s="impact" em={100} v={0.4} />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const caos = [
    { bg: "#F4C6D8", cor: "#8A2B54", fonte: "Georgia, serif", txt: "Clínica Vida", tam: 40 },
    { bg: "#1E3A8A", cor: "#E9F0FF", fonte: "Impact, sans-serif", txt: "CLÍNICA VIDA", tam: 42 },
    { bg: "#E7F7EC", cor: "#1F7A45", fonte: "'Comic Sans MS', cursive", txt: "clinica vida :)", tam: 36 },
    { bg: "#6D28D9", cor: "#FDF4FF", fonte: "Courier New, monospace", txt: "Clín. Vida", tam: 40 },
    { bg: "#F1F1F1", cor: "#B91C1C", fonte: "Times New Roman, serif", txt: "PROMO!!!", tam: 46 },
    { bg: "#0F766E", cor: "#CCFBF1", fonte: "Verdana, sans-serif", txt: "Vida Clínica", tam: 34 },
  ];
  return (
    <AbsoluteFill>
      <Cabecalho n="2" titulo="Identidade" />
      <div style={{ position: "absolute", top: 470, left: 110, width: 860, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {caos.map((c, i) => {
          const s = spring({ frame: f - 6 - i * 4, fps: FPS, config: { damping: 14 } });
          const troca = 56 + i * 8;
          const vira = interpolate(f, [troca, troca + 8], [0, 1], clamp);
          const virado = vira > 0.5;
          const rot = virado ? [-6, 5, -3, 7, -5, 4][i] : 0;
          const tremor = f > 110 ? Math.sin(f * 1.6 + i * 2) * 3 : 0;
          return (
            <div
              key={i}
              style={{
                height: 270,
                borderRadius: 22,
                background: virado ? c.bg : K.card,
                border: virado ? "none" : `2px solid ${K.cyan}44`,
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                padding: 14,
                color: c.cor,
                fontFamily: c.fonte,
                fontWeight: 700,
                fontSize: c.tam,
                lineHeight: 1.1,
                opacity: s,
                transform: `translate(${tremor}px, ${(1 - s) * 50}px) scaleX(${Math.abs(1 - 2 * vira) * 0.9 + 0.1}) rotate(${rot}deg)`,
                boxShadow: virado ? "0 20px 40px #0009" : `0 0 30px ${K.cyan}18`,
              }}
            >
              {virado ? c.txt : <Loja size={130} />}
            </div>
          );
        })}
      </div>
      <Centro top={1080}>
        <Palavra txt="outra empresa?" em={112} size={118} />
      </Centro>
      {caos.map((_, i) => (
        <Som key={i} s="pop" em={6 + i * 4} v={0.22} />
      ))}
      {caos.map((_, i) => (
        <Som key={`t${i}`} s="swipe" em={56 + i * 8} v={0.25} />
      ))}
      <Som s="glitch" em={106} v={0.35} />
      <Som s="impact" em={112} v={0.4} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const itens = ["Início", "Sobre nós", "Galeria", "Novidades", "Promoções", "Parceiros", "Eventos", "Blog", "Nossa história", "Coleções", "Trabalhe conosco", "Depoimentos"];
  const lista = [...itens, ...itens, ...itens];
  // rolagem que acelera (cliente procurando)
  const pos = (t: number) => (t < 12 ? 0 : Math.pow(t - 12, 1.9) * 0.55);
  const y = -Math.min(pos(f), 2600);
  const vel = f > 12 && f < 96 ? Math.min(45, (pos(f + 1) - pos(f)) * 0.9) : 0;
  const lst = spring({ frame: f - 2, fps: FPS, config: { damping: 15 } });
  const some = ease(f, 92, 10);
  const pontos = f >= 98 && f < 116;
  return (
    <AbsoluteFill>
      <Cabecalho n="3" titulo="Achar o WhatsApp" />
      <div style={{ position: "absolute", top: 440, left: 160, width: 760, height: 760, overflow: "hidden", opacity: lst * (1 - some), maskImage: "linear-gradient(transparent, #000 12%, #000 88%, transparent)" }}>
        <Rastro v={vel} style={{ transform: `translateY(${y}px)` }}>
          {lista.map((t, i) => (
            <div key={i} style={{ height: 96, marginBottom: 14, borderRadius: 24, background: K.card, border: "1.5px solid #FFFFFF10", display: "flex", alignItems: "center", gap: 20, padding: "0 26px" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "#FFFFFF12" }} />
              <div style={{ color: K.white, fontSize: 36, fontWeight: 700, flex: 1 }}>{t}</div>
              <div style={{ color: K.muted, fontSize: 36 }}>›</div>
            </div>
          ))}
        </Rastro>
      </div>
      {/* cursor */}
      <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: 700 + Math.sin(f / 7) * 40, top: 800 + Math.cos(f / 9) * 120, opacity: 1 - some, filter: "drop-shadow(0 4px 8px #000)" }}>
        <path d="M5 3l13 9-6 1.5L9 20z" fill={K.white} stroke={K.bg} strokeWidth={1.2} />
      </svg>
      {pontos && (
        <Centro top={760}>
          <div style={{ display: "flex", gap: 16, background: K.card2, borderRadius: 50, padding: "26px 40px" }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: K.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + i * 4) / 4)) }} />
            ))}
          </div>
        </Centro>
      )}
      <Centro top={740}>
        <Palavra txt="desiste." em={116} size={200} />
      </Centro>
      <Som s="swipe" em={14} v={0.25} />
      <Som s="swipe" em={40} v={0.3} />
      <Som s="swipe" em={60} v={0.35} />
      <Som s="riser" em={50} v={0.2} />
      <Som s="pop" em={98} v={0.3} />
      <Som s="erro" em={116} v={0.4} />
    </AbsoluteFill>
  );
};

const Virada: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 3, 14], [0, 0.6, 0], clamp);
  const card = spring({ frame: f - 14, fps: FPS, config: { damping: 13 } });
  const chips = [
    { t: "Site próprio", em: 44 },
    { t: "Cara única", em: 64 },
    { t: "WhatsApp a 1 toque", em: 84 },
  ];
  return (
    <AbsoluteFill>
      <Centro top={235}>
        <div style={{ fontSize: 62, fontWeight: 900, color: K.white, letterSpacing: -2, opacity: ease(f, 4, 6) }}>Do tamanho que</div>
        <Palavra txt="ela é." em={8} size={130} />
      </Centro>
      <Centro top={500} style={{ opacity: card, transform: `scale(${0.85 + 0.15 * card})` }}>
        <EmpresaCard destaque estrelas={5} botao="WhatsApp" botaoCor={K.lime} zap />
      </Centro>
      <Centro top={710}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, width: 900 }}>
          {chips.map((c, i) => {
            const s = spring({ frame: f - c.em, fps: FPS, config: { damping: 12 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: K.card, border: `1.5px solid ${K.cyan}55`, borderRadius: 40, padding: "14px 24px 14px 16px", color: K.white, fontSize: 34, fontWeight: 800, opacity: s, transform: `scale(${0.7 + 0.3 * s})` }}>
                <Check size={36} />
                {c.t}
              </div>
            );
          })}
        </div>
      </Centro>
      <Centro top={950}>
        <div style={{ display: "flex", gap: 18 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const st = 108 + i * 6;
            return (
              <div key={i} style={{ transform: `scale(${0.85 + 0.15 * spring({ frame: f - st - 6, fps: FPS, config: { damping: 9 } })})` }}>
                <Estrela size={130} prog={ease(f, st, 8)} fill={ease(f, st + 6, 6)} />
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 34, color: K.white, fontSize: 70, fontWeight: 900, letterSpacing: 4, opacity: ease(f, 146, 10), transform: `translateY(${(1 - ease(f, 146, 10)) * 20}px)` }}>
          100% NO GOOGLE
        </div>
      </Centro>
      <AbsoluteFill style={{ background: K.cyan, opacity: flash }} />
      <Som s="shimmer" em={0} v={0.45} />
      <Som s="impact" em={8} v={0.4} />
      {chips.map((c, i) => (
        <Som key={i} s="check" em={c.em} v={0.3} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Som key={`e${i}`} s="estrela" em={114 + i * 6} v={0.32} />
      ))}
      <Som s="ding" em={146} v={0.3} />
    </AbsoluteFill>
  );
};

const Sincero: React.FC = () => {
  const f = useCurrentFrame();
  const pill = spring({ frame: f, fps: FPS, config: { damping: 13 } });
  const btn = spring({ frame: f - 34, fps: FPS, config: { damping: 14 } });
  // cursor: vai pro "Não", hesita, vai pro "Sim"
  const cx = interpolate(f, [44, 60, 76, 92], [760, 690, 690, 360], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(f, [44, 60], [1300, 1110], { ...clamp, easing: Easing.out(Easing.cubic) });
  const naNao = f >= 58 && f < 82;
  const noSim = f >= 90;
  const B = (txt: string, on: boolean) => (
    <div style={{ width: 300, height: 120, borderRadius: 60, display: "grid", placeItems: "center", fontSize: 50, fontWeight: 900, background: on ? K.cyan : K.card, color: on ? K.bg : K.white, border: `2px solid ${on ? K.cyan : "#FFFFFF1A"}`, boxShadow: on ? `0 0 50px ${K.cyan}66` : "none", transform: `scale(${on ? 1.05 : 1})` }}>
      {txt}
    </div>
  );
  return (
    <AbsoluteFill>
      <Centro top={380} style={{ opacity: pill, transform: `scale(${0.8 + 0.2 * pill})` }}>
        <div style={{ padding: "22px 46px", borderRadius: 30, background: K.card, border: `2px solid ${K.cyan}66`, color: K.white, fontSize: 60, fontWeight: 900 }}>Seja sincero:</div>
      </Centro>
      <Centro top={580}>
        <Palavra txt="Um cliente novo" em={8} size={86} cor={K.white} />
        <div style={{ height: 10 }} />
        <Palavra txt="confiaria" em={16} size={130} />
        <Palavra txt="em você?" em={22} size={130} />
      </Centro>
      <div style={{ position: "absolute", top: 1060, width: W, display: "flex", justifyContent: "center", gap: 40, opacity: btn, transform: `translateY(${(1 - btn) * 40}px)` }}>
        {B("Sim", noSim)}
        {B("Não", naNao)}
      </div>
      <svg width={80} height={80} viewBox="0 0 24 24" style={{ position: "absolute", left: cx, top: cy, opacity: f > 44 ? 1 : 0, filter: "drop-shadow(0 4px 8px #000)" }}>
        <path d="M5 3l13 9-6 1.5L9 20z" fill={K.white} stroke={K.bg} strokeWidth={1.2} />
      </svg>
      <Som s="pop" em={0} v={0.3} />
      <Som s="whoosh" em={16} v={0.3} />
      <Som s="tick" em={58} v={0.35} />
      <Som s="tick" em={90} v={0.35} />
      <Som s="tap" em={96} v={0.5} />
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = spring({ frame: f, fps: FPS, config: { damping: 14 } });
  const sSite = spring({ frame: f - 8, fps: FPS, config: { damping: 9 } });
  const l2 = ease(f, 22, 8);
  const sGar = spring({ frame: f - 44, fps: FPS, config: { damping: 12 } });
  const logo = ease(f, 70, 14);
  return (
    <AbsoluteFill>
      <Centro top={400}>
        <div style={{ fontSize: 80, fontWeight: 900, color: K.white, opacity: s1 }}>Comenta</div>
        <div
          style={{
            marginTop: 20,
            padding: "18px 70px",
            borderRadius: 36,
            border: `4px solid ${K.cyan}`,
            background: `${K.cyan}14`,
            color: K.cyan,
            fontSize: 170,
            fontWeight: 900,
            letterSpacing: 8,
            lineHeight: 1.05,
            transform: `scale(${sSite})`,
            boxShadow: `0 0 70px ${K.cyan}55, inset 0 0 40px ${K.cyan}22`,
          }}
        >
          SITE
        </div>
        <div style={{ marginTop: 40, fontSize: 58, fontWeight: 900, color: K.white, textAlign: "center", lineHeight: 1.15, letterSpacing: -1, opacity: l2, transform: `translateY(${(1 - l2) * 20}px)` }}>
          que eu te mostro
          <br />
          como ficaria o seu.
        </div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 50, border: `2.5px solid ${K.lime}`, color: K.lime, fontSize: 42, fontWeight: 900, opacity: sGar, transform: `scale(${0.8 + 0.2 * sGar})` }}>
          <svg width={46} height={46} viewBox="0 0 24 24">
            <path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill="none" stroke={K.lime} strokeWidth={2} />
            <path d="M8.2 12.2l2.6 2.6 5-5.2" fill="none" stroke={K.lime} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Garantia de 7 dias
        </div>
      </Centro>
      <div style={{ opacity: logo }}>
        <Assinatura larg={300} top={1390} op={1} />
      </div>
      <Som s="whoosh" em={0} v={0.3} />
      <Som s="impact" em={8} v={0.5} />
      <Som s="check" em={44} v={0.4} />
      <Som s="glint" em={70} v={0.35} />
    </AbsoluteFill>
  );
};

const MAPA: Record<string, React.FC> = { boa: Boa, pequena: Pequena, mesma: Mesma, pior: Pior, perdendo: Perdendo, tres: Tres, s1: S1, s2: S2, s3: S3, virada: Virada, sincero: Sincero, cta: Cta };

export const ReelPresenca2Video: React.FC = () => {
  useFonts();
  let t = 0;
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>
      <Circuitos />
      {CENAS2.map((c, i) => {
        const from = t;
        t += c.dur;
        const Cena = MAPA[c.id];
        return (
          <Sequence key={c.id} from={from} durationInFrames={c.dur}>
            {i === 0 ? (
              <Cena />
            ) : (
              <Whip dur={c.dur} fim={i === CENAS2.length - 1}>
                <Cena />
              </Whip>
            )}
            {i > 0 && <Som s="whoosh" em={0} v={0.22} />}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={TOTAL2 - CENAS2[CENAS2.length - 1].dur}>
        <Assinatura larg={210} top={130} op={0.85} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const CapaPresenca2: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif" }}>
      <Circuitos />
      <Centro top={430}>
        <div style={{ fontSize: 92, fontWeight: 900, color: K.white, letterSpacing: -3 }}>Sua empresa é</div>
        <div style={{ fontSize: 260, fontWeight: 900, color: K.cyan, letterSpacing: -9, lineHeight: 1, textShadow: `0 0 70px ${K.cyan}66` }}>boa.</div>
      </Centro>
      <Centro top={850} style={{ transform: "scale(0.95)" }}>
        <EmpresaCard estrelas={1} apagado={1} />
      </Centro>
      <Centro top={1080}>
        <div style={{ fontSize: 76, fontWeight: 900, color: K.white, letterSpacing: -2 }}>Mas no celular</div>
        <div style={{ fontSize: 118, fontWeight: 900, color: K.cyan, letterSpacing: -4, lineHeight: 1.05, textShadow: `0 0 50px ${K.cyan}55` }}>parece pequena.</div>
      </Centro>
      <Assinatura larg={230} top={1440} op={0.9} />
    </AbsoluteFill>
  );
};

export const Presenca2Comp: React.FC = () => (
  <>
    <Composition id="ReelPresenca2" component={ReelPresenca2Video} durationInFrames={TOTAL2} fps={FPS} width={1080} height={1920} />
    <Still id="CapaPresenca2" component={CapaPresenca2} width={1080} height={1920} />
  </>
);
