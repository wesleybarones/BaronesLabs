import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { C, Fundo, useFonts } from "./Composition";

// Carrossel 1080x1350 com a identidade BaronesLabs.
const W = 1080;
const H = 1350;
const TOTAL = 4;


// ---------- Elementos de Natal ----------
const VERMELHO = "#FF3B5C";
const VERDE = "#3DFF9A";

// gorro de Papai Noel; a base (aba) fica centrada em (largura/2, 78% da altura)
export const Gorro: React.FC<{ largura: number; style?: React.CSSProperties }> = ({ largura, style }) => (
  <svg width={largura} height={largura * 0.8} viewBox="0 0 200 160" style={{ overflow: "visible", ...style }}>
    <defs>
      <linearGradient id="gv" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FF5470" />
        <stop offset="1" stopColor="#C8102E" />
      </linearGradient>
    </defs>
    <path d="M28 122 C40 70 80 22 132 18 C160 16 182 34 186 62 C170 46 150 44 140 56 C150 80 160 100 172 122 Z" fill="url(#gv)" style={{ filter: `drop-shadow(0 0 10px ${VERMELHO}aa)` }} />
    <path d="M60 60 C80 40 110 28 130 26" stroke="#ffffff55" strokeWidth="6" fill="none" strokeLinecap="round" />
    <rect x="14" y="112" width="172" height="36" rx="18" fill="#F4F6FF" style={{ filter: "drop-shadow(0 0 10px #ffffff88)" }} />
    <circle cx="188" cy="70" r="20" fill="#F4F6FF" style={{ filter: "drop-shadow(0 0 10px #ffffff88)" }} />
  </svg>
);

// logo com gorro na ponta de cima do hexágono
const LogoNatal: React.FC<{ largura: number }> = ({ largura }) => {
  const altura = largura * (1536 / 3600);
  const g = largura * 0.2;
  return (
    <div style={{ position: "relative", width: largura, height: altura, alignSelf: "center" }}>
      <Img src={staticFile("barones-labs-logo-transparente.png")} style={{ width: largura }} />
      <Gorro largura={g} style={{ position: "absolute", left: largura * 0.25 - g * 0.55, top: altura * 0.085 - g * 0.56, transform: "rotate(-18deg)" }} />
    </div>
  );
};

const IconeNatal: React.FC<{ tamanho: number }> = ({ tamanho }) => {
  const g = tamanho * 0.62;
  return (
    <div style={{ position: "relative", width: tamanho, height: tamanho }}>
      <Img src={staticFile("barones-labs-icone-transparente.png")} style={{ width: tamanho, height: tamanho }} />
      <Gorro largura={g} style={{ position: "absolute", left: tamanho * 0.5 - g * 0.55, top: tamanho * 0.085 - g * 0.56, transform: "rotate(-18deg)" }} />
    </div>
  );
};

// neve: pontos fixos (mesmo resultado a cada render)
const Neve: React.FC<{ seed: number }> = ({ seed }) => {
  let x = seed * 9301 + 49297;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const flocos = Array.from({ length: 70 }).map(() => ({ l: rnd() * W, t: rnd() * H, r: 2 + rnd() * 5, o: 0.15 + rnd() * 0.45 }));
  return (
    <AbsoluteFill>
      {flocos.map((f, i) => (
        <div key={i} style={{ position: "absolute", left: f.l, top: f.t, width: f.r * 2, height: f.r * 2, borderRadius: "50%", background: "#fff", opacity: f.o, filter: f.r > 5 ? "blur(1.5px)" : "none" }} />
      ))}
    </AbsoluteFill>
  );
};

// varal de luzinhas neon no topo
const Luzes: React.FC<{ top?: number }> = ({ top = 0 }) => {
  const cores = [VERMELHO, C.yellow, C.cyan, VERDE, C.magenta];
  const n = 13;
  const y = (t: number) => 26 + Math.sin(t * Math.PI * 3) * 22 + t * 0; // ondas
  const pts = Array.from({ length: n }).map((_, i) => {
    const t = i / (n - 1);
    return { x: 20 + t * (W - 40), y: y(t) };
  });
  const d = Array.from({ length: 61 }).map((_, i) => {
    const t = i / 60;
    return `${i ? "L" : "M"}${20 + t * (W - 40)} ${y(t)}`;
  }).join(" ");
  return (
    <svg width={W} height={110} style={{ position: "absolute", left: 0, top }}>
      <path d={d} stroke="#2a3150" strokeWidth="4" fill="none" />
      {pts.map((p, i) => {
        const cor = cores[i % cores.length];
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <rect x="-6" y="0" width="12" height="10" rx="2" fill="#3a4060" />
            <ellipse cx="0" cy="24" rx="11" ry="16" fill={cor} style={{ filter: `drop-shadow(0 0 10px ${cor}) drop-shadow(0 0 22px ${cor}aa)` }} />
            <ellipse cx="-3" cy="18" rx="3" ry="5" fill="#ffffffaa" />
          </g>
        );
      })}
    </svg>
  );
};

// bola de Natal pendurada
const Bola: React.FC<{ x: number; fio: number; cor: string; r?: number }> = ({ x, fio, cor, r = 34 }) => (
  <svg width={r * 2 + 40} height={fio + r * 2 + 20} style={{ position: "absolute", left: x - r - 20, top: 0, overflow: "visible" }}>
    <line x1={r + 20} y1={0} x2={r + 20} y2={fio} stroke="#ffffff55" strokeWidth="2" />
    <rect x={r + 20 - 9} y={fio - 2} width="18" height="14" rx="3" fill="#c9cfe6" />
    <circle cx={r + 20} cy={fio + 12 + r} r={r} fill={cor} style={{ filter: `drop-shadow(0 0 18px ${cor}aa)` }} />
    <circle cx={r + 20 - r * 0.35} cy={fio + 12 + r * 0.6} r={r * 0.22} fill="#ffffff88" />
    <path d={`M${20 + r * 0.15} ${fio + 12 + r * 1.1} Q ${r + 20} ${fio + 12 + r * 1.45} ${20 + r * 1.85} ${fio + 12 + r * 1.1}`} stroke="#ffffff66" strokeWidth="4" fill="none" />
  </svg>
);

// presente neon
const Presente: React.FC<{ tamanho: number; cor?: string; laco?: string; style?: React.CSSProperties }> = ({ tamanho, cor = C.magenta, laco = C.yellow, style }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" style={{ overflow: "visible", ...style }}>
    <rect x="12" y="40" width="76" height="54" rx="6" fill={`${cor}33`} stroke={cor} strokeWidth="5" style={{ filter: `drop-shadow(0 0 10px ${cor})` }} />
    <rect x="6" y="28" width="88" height="16" rx="5" fill={`${cor}55`} stroke={cor} strokeWidth="5" />
    <rect x="45" y="28" width="10" height="66" fill={laco} />
    <path d="M50 28 C36 6 18 14 28 26 C32 30 44 29 50 28 C56 29 68 30 72 26 C82 14 64 6 50 28 Z" fill="none" stroke={laco} strokeWidth="5" style={{ filter: `drop-shadow(0 0 8px ${laco})` }} />
  </svg>
);

const Moldura: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif", color: C.white }}>
      <Fundo />
      <Neve seed={n} />
      <AbsoluteFill style={{ padding: "110px 96px 150px" }}>{children}</AbsoluteFill>
      {/* rodapé */}
      <div
        style={{
          position: "absolute", left: 96, right: 96, bottom: 56, display: "flex",
          alignItems: "center", justifyContent: "space-between", fontSize: 30, fontWeight: 700, color: C.muted,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <IconeNatal tamanho={54} />
          @wesleybarones
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {Array.from({ length: TOTAL }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i + 1 === n ? 40 : 12, height: 12, borderRadius: 6,
                background: i + 1 === n ? C.cyan : "#ffffff33",
                boxShadow: i + 1 === n ? `0 0 14px ${C.cyan}` : "none",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; cor?: string }> = ({ children, cor = C.cyan }) => (
  <div
    style={{
      alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 26px",
      border: `2px solid ${cor}66`, borderRadius: 999, color: cor, fontSize: 28, fontWeight: 700,
      letterSpacing: 4, textTransform: "uppercase",
    }}
  >
    <span style={{ width: 12, height: 12, borderRadius: 6, background: C.yellow, boxShadow: `0 0 14px ${C.yellow}` }} />
    {children}
  </div>
);

const Neon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: C.cyan, textShadow: `0 0 36px ${C.cyan}88, 3px 3px 0 ${C.magenta}` }}>{children}</span>
);

const Busca: React.FC<{ texto: string; largura?: number }> = ({ texto, largura = 888 }) => (
  <div
    style={{
      width: largura, display: "flex", alignItems: "center", gap: 22, padding: "26px 34px",
      background: "#F4F6FF", borderRadius: 999, color: "#1b2033", fontSize: 36, fontWeight: 500,
      boxShadow: `0 0 0 4px ${C.cyan}55, 0 20px 60px #0008`,
    }}
  >
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#5b6380" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
    <span>{texto}</span>
    <span style={{ width: 3, height: 40, background: C.cyan, marginLeft: -12 }} />
  </div>
);

// ---------- Slide 1 ----------
const S1: React.FC = () => (
  <Moldura n={1}>
    <Luzes />
    <Presente tamanho={170} style={{ position: "absolute", left: 90, bottom: 150 }} />
    <Presente tamanho={110} cor={C.cyan} laco={VERMELHO} style={{ position: "absolute", left: 270, bottom: 150 }} />
    <Pill>Véspera de Natal</Pill>
    <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.04, marginTop: 70 }}>
      Hoje tem gente procurando presente de última hora.
    </div>
    <div style={{ fontSize: 140, fontWeight: 900, lineHeight: 1, marginTop: 40 }}>
      <Neon>Pelo celular.</Neon>
    </div>
    <div style={{ flex: 1 }} />
    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 700, color: C.yellow }}>
      Arrasta
      <svg width="54" height="30" viewBox="0 0 54 30" fill="none" stroke={C.yellow} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 15h48M37 3l13 12-13 12" />
      </svg>
    </div>
  </Moldura>
);

// ---------- Slide 2 ----------
const Resultado: React.FC<{ nome: string; nota: string; tags: string[]; destaque?: boolean }> = ({ nome, nota, tags, destaque }) => (
  <div
    style={{
      padding: "26px 34px", borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "space-between",
      background: destaque ? `${C.cyan}1c` : "#ffffff0a",
      border: destaque ? `3px solid ${C.cyan}` : "2px solid #ffffff1a",
      boxShadow: destaque ? `0 0 40px ${C.cyan}55` : "none",
      opacity: destaque ? 1 : 0.55,
    }}
  >
    <div>
      <div style={{ fontSize: 36, fontWeight: 800 }}>{nome}</div>
      <div style={{ fontSize: 28, fontWeight: 500, color: C.yellow, marginTop: 6 }}>{nota}</div>
    </div>
    <div style={{ display: "flex", gap: 10 }}>
      {tags.map((t) => (
        <div key={t} style={{ fontSize: 24, fontWeight: 700, padding: "8px 16px", borderRadius: 12, background: "#ffffff14" }}>{t}</div>
      ))}
    </div>
  </div>
);

const S2: React.FC = () => (
  <Moldura n={2}>
    <Bola x={880} fio={20} cor={VERMELHO} r={30} />
    <Bola x={975} fio={60} cor={C.cyan} r={26} />
    <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.1 }}>
      Ela digita no Google:
    </div>
    <div style={{ marginTop: 44 }}>
      <Busca texto="loja de presente perto de mim" />
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 48 }}>
      <Resultado nome="Loja A" nota="★★★★★ 4,9 · 212 avaliações" tags={["Site", "WhatsApp"]} destaque />
      <Resultado nome="Loja B" nota="★★★★ 4,1 · 18 avaliações" tags={["Sem site"]} />
      <Resultado nome="Loja C" nota="Sem avaliações" tags={["Sem site"]} />
    </div>
    <div style={{ flex: 1 }} />
    <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.15 }}>
      Ela escolhe a que passa confiança em <Neon>5 segundos.</Neon>
    </div>
  </Moldura>
);

// ---------- Slide 3 ----------
const Coluna: React.FC<{ titulo: string; itens: string[]; ok: boolean; rodape: string }> = ({ titulo, itens, ok, rodape }) => {
  const cor = ok ? C.cyan : C.magenta;
  return (
    <div
      style={{
        flex: 1, padding: "44px 34px", borderRadius: 36, display: "flex", flexDirection: "column", gap: 40,
        background: ok ? `${C.cyan}14` : "#ffffff08", border: `3px solid ${cor}${ok ? "" : "88"}`,
        boxShadow: ok ? `0 0 50px ${C.cyan}44` : "none",
      }}
    >
      <div style={{ fontSize: 50, fontWeight: 900, color: cor, marginBottom: 10 }}>{titulo}</div>
      {itens.map((t) => (
        <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 16, fontSize: 38, lineHeight: 1.15, fontWeight: 700, opacity: ok ? 1 : 0.6, textDecoration: ok ? "none" : "line-through", textDecorationColor: `${C.magenta}aa` }}>
          <span style={{ color: cor, fontSize: 40, fontWeight: 900, width: 36 }}>{ok ? "✓" : "✕"}</span>
          {t}
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.2, color: ok ? C.white : C.muted }}>{rodape}</div>
    </div>
  );
};

const S3: React.FC = () => (
  <Moldura n={3}>
    <Luzes />
    <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.06 }}>
      Quem <Neon>vende hoje</Neon> e quem fica esperando.
    </div>
    <div style={{ display: "flex", gap: 28, marginTop: 64, flex: 1 }}>
      <Coluna titulo="Com site" ok itens={["Aparece no Google", "Avaliações à vista", "WhatsApp em 1 toque"]} rodape="Cliente novo te acha e compra hoje." />
      <Coluna titulo="Só Instagram" ok={false} itens={["Aparece no Google", "Avaliações à vista", "WhatsApp em 1 toque"]} rodape="Depende do cliente já te conhecer." />
    </div>
  </Moldura>
);

// ---------- Slide 4 ----------
const S4: React.FC = () => (
  <Moldura n={4}>
    <Luzes />
    <Presente tamanho={130} style={{ position: "absolute", left: 70, bottom: 230 }} />
    <Presente tamanho={110} cor={C.cyan} laco={VERMELHO} style={{ position: "absolute", right: 70, bottom: 240 }} />
    <div style={{ marginTop: 60, alignSelf: "center" }}>
      <LogoNatal largura={540} />
    </div>
    <div style={{ flex: 1 }} />
    <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.04, textAlign: "center" }}>
      Em 2027, seu negócio vai ser <Neon>encontrado?</Neon>
    </div>
    <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, textAlign: "center", marginTop: 40 }}>
      Feliz Natal pra você e pro seu negócio.
    </div>
    <div style={{ flex: 1 }} />
    <div
      style={{
        alignSelf: "center", padding: "30px 70px", borderRadius: 999, background: C.yellow, color: C.bg,
        fontSize: 60, fontWeight: 900, boxShadow: `0 0 60px ${C.yellow}88`,
      }}
    >
      Comenta SITE
    </div>
    <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, textAlign: "center", marginTop: 26 }}>
      que eu te mostro como ficaria o seu
    </div>
  </Moldura>
);

export const CarrosselNatal = () => (
  <>
    {[S1, S2, S3, S4].map((S, i) => (
      <Still key={i} id={`Natal${i + 1}`} component={S} width={W} height={H} />
    ))}
  </>
);
