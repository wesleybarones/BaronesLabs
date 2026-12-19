import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { C, Fundo, useFonts } from "./Composition";

// Carrossel 1080x1350 com a identidade BaronesLabs.
const W = 1080;
const H = 1350;
const TOTAL = 4;

const Moldura: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, sans-serif", color: C.white }}>
      <Fundo />
      <AbsoluteFill style={{ padding: "110px 96px 150px" }}>{children}</AbsoluteFill>
      {/* rodapé */}
      <div
        style={{
          position: "absolute", left: 96, right: 96, bottom: 56, display: "flex",
          alignItems: "center", justifyContent: "space-between", fontSize: 30, fontWeight: 700, color: C.muted,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("barones-labs-icone-transparente.png")} style={{ width: 54, height: 54 }} />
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
    <Img src={staticFile("barones-labs-logo-transparente.png")} style={{ width: 520, alignSelf: "center", marginTop: 10 }} />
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
