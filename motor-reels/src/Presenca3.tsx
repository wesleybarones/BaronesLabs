import React from "react";
import { AbsoluteFill, Composition, Sequence, Still, interpolate, spring, useCurrentFrame } from "remotion";
import { useFonts } from "./Composition";
import { Assinatura, Check, Circuitos, IconeZap, K, Lupa, Som, clamp } from "./Presenca";

// Reel Presença v3: motion 2D flat, tipografia cinética e UI falsa animada.
const FPS = 30;
const W = 1080;
const FONTE = "Inter, sans-serif";

export const CENAS3 = [
  { id: "isca", dur: 75 },
  { id: "gancho", dur: 84 },
  { id: "pequena", dur: 96 },
  { id: "tres", dur: 60 },
  { id: "busca", dur: 165 },
  { id: "posts", dur: 155 },
  { id: "menu", dur: 175 },
  { id: "virada", dur: 210 },
  { id: "sincero", dur: 108 },
  { id: "cta", dur: 147 },
];
export const TOTAL3 = CENAS3.reduce((a, c) => a + c.dur, 0);
const INI = CENAS3.reduce<number[]>((a, c, i) => [...a, i === 0 ? 0 : a[i - 1] + CENAS3[i - 1].dur], []);

// ---------- movimento ----------
const sp = (f: number, at: number, damping = 11, stiffness = 170) =>
  spring({ frame: f - at, fps: FPS, config: { damping, stiffness } });
const lin = (f: number, a: number, b: number, de = 0, ate = 1) => interpolate(f, [a, b], [de, ate], clamp);

// pop-in com overshoot (cards e chips)
const Pop: React.FC<{ f: number; at: number; style?: React.CSSProperties; y?: number; origem?: string; children: React.ReactNode }> = ({ f, at, style, y = 40, origem = "center", children }) => {
  const p = sp(f, at, 10, 190);
  return (
    <div style={style}>
      <div style={{ opacity: lin(p, 0, 0.35), transform: `translateY(${(1 - p) * y}px) scale(${0.55 + 0.45 * p})`, transformOrigin: origem }}>{children}</div>
    </div>
  );
};

// tipografia cinética: palavra por palavra com mola
type Palavra = { t: string; cor?: string };
type Linha = { p: Palavra[]; size: number };
const Frase: React.FC<{ f: number; at: number; linhas: Linha[]; top: number; stagger?: number }> = ({ f, at, linhas, top, stagger = 3 }) => {
  let i = 0;
  return (
    <div style={{ position: "absolute", top, width: W, padding: "0 60px", textAlign: "center" }}>
      {linhas.map((l, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: l.size * 0.26, lineHeight: 1.02 }}>
          {l.p.map((w) => {
            const k = sp(f, at + i++ * stagger, 9, 210);
            return (
              <span
                key={w.t + i}
                style={{
                  display: "inline-block",
                  fontFamily: FONTE,
                  fontWeight: 900,
                  fontSize: l.size,
                  letterSpacing: -l.size * 0.045,
                  color: w.cor ?? K.white,
                  opacity: lin(k, 0, 0.3),
                  transform: `translateY(${(1 - k) * l.size * 0.5}px) scale(${0.7 + 0.3 * k})`,
                }}
              >
                {w.t}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const L = (txt: string, size: number, destaque: string[] = []): Linha => ({
  size,
  p: txt.split(" ").map((t) => ({ t, cor: destaque.includes(t) ? K.cyan : undefined })),
});

// saída rápida de cada cena
const Cena: React.FC<{ dur: number; children: (f: number) => React.ReactNode; semSaida?: boolean }> = ({ dur, children, semSaida }) => {
  const f = useCurrentFrame();
  const s = semSaida ? 0 : lin(f, dur - 7, dur);
  return <AbsoluteFill style={{ opacity: 1 - s, transform: `translateY(${-s * 50}px) scale(${1 + s * 0.04})` }}>{children(f)}</AbsoluteFill>;
};

// cortina flat ciano (transição de virada)
const Cortina: React.FC<{ f: number }> = ({ f }) => {
  const a = lin(f, 0, 9);
  const b = lin(f, 7, 16);
  return <div style={{ position: "absolute", top: 0, bottom: 0, left: `${b * 100}%`, width: `${(a - b) * 100}%`, background: K.cyan }} />;
};

// ---------- peças de UI flat ----------
const Estrela: React.FC<{ size: number; cor?: string; s?: number }> = ({ size, cor = K.cyan, s = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${s})`, display: "block" }}>
    <path d="M12 1.8l3 6.3 6.9.9-5.1 4.7 1.3 6.8L12 17.1l-6.1 3.4 1.3-6.8L2.1 9l6.9-.9z" fill={cor} />
  </svg>
);
const Estrelas: React.FC<{ f: number; at?: number; n?: number; acesas?: number; size?: number; apaga?: number }> = ({ f, at = 0, n = 5, acesas = 5, size = 40, apaga }) => (
  <div style={{ display: "flex", gap: size * 0.18 }}>
    {Array.from({ length: n }).map((_, i) => {
      const k = sp(f, at + i * 4, 8, 220);
      const apagou = apaga !== undefined && f >= apaga + (n - 1 - i) * 5 && i >= acesas;
      return <Estrela key={i} size={size} s={k} cor={i < acesas || !apagou ? K.cyan : "#3A3E48"} />;
    })}
  </div>
);
const Chip: React.FC<{ txt: string; cor?: string; fundo?: string; size?: number }> = ({ txt, cor = K.muted, fundo = "#1E2028", size = 30 }) => (
  <div style={{ display: "inline-flex", padding: `${size * 0.4}px ${size * 0.8}px`, borderRadius: 999, background: fundo, color: cor, fontFamily: FONTE, fontWeight: 700, fontSize: size, whiteSpace: "nowrap" }}>{txt}</div>
);
const IconeLoja: React.FC<{ size: number; cor?: string; fundo?: string }> = ({ size, cor = K.cyan, fundo = "#00F0FF1F" }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, background: fundo, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <path d="M3 9l1.5-5h15L21 9" fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" />
      <path d="M3 9h18v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" fill={cor} />
      <path d="M5 13v7h14v-7M10 20v-4h4v4" fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  </div>
);
const Txt: React.FC<{ s: number; c?: string; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = K.white, w = 700, style, children }) => (
  <div style={{ fontFamily: FONTE, fontSize: s, color: c, fontWeight: w, letterSpacing: -s * 0.02, lineHeight: 1.15, ...style }}>{children}</div>
);

// ficha de empresa (estilo Google)
const Ficha: React.FC<{ f: number; at?: number; nome: string; nota?: string; acesas?: number; apaga?: number; linha?: string; largura?: number; children?: React.ReactNode }> = ({ f, at = 0, nome, nota = "5,0", acesas = 5, apaga, linha, largura = 760, children }) => (
  <div style={{ width: largura, padding: 34, borderRadius: 40, background: K.card, border: "2px solid #22252D", boxSizing: "border-box" }}>
    <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
      <IconeLoja size={104} cor={acesas < 5 && apaga !== undefined && f > apaga ? "#5A5F6B" : K.cyan} fundo={acesas < 5 && apaga !== undefined && f > apaga ? "#22252D" : "#00F0FF1F"} />
      <div>
        <Txt s={46} w={900}>{nome}</Txt>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
          {nota && <Txt s={32} c={K.muted}>{nota}</Txt>}
          <Estrelas f={f} at={at} acesas={acesas} apaga={apaga} size={34} />
        </div>
        {linha && <Txt s={28} c={K.muted} style={{ marginTop: 8 }}>{linha}</Txt>}
      </div>
    </div>
    {children}
  </div>
);

// celular flat que sobe da base
const Celular: React.FC<{ f: number; at?: number; top?: number; escuro?: number; children: React.ReactNode }> = ({ f, at = 0, top = 640, escuro = 0, children }) => {
  const p = sp(f, at, 15, 120);
  return (
    <div style={{ position: "absolute", left: 120, top, width: 840, height: 1500, transform: `translateY(${(1 - p) * 1100}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 100, background: "#1E2028" }} />
      <div style={{ position: "absolute", inset: 16, borderRadius: 86, background: "#0F1015", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 34, left: 64, right: 64, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Txt s={30} w={700}>9:41</Txt>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {[10, 16, 22].map((h) => (
              <div key={h} style={{ width: 8, height: h, borderRadius: 3, background: K.white }} />
            ))}
            <div style={{ width: 48, height: 24, borderRadius: 7, border: `3px solid ${K.white}`, marginLeft: 8, padding: 2, boxSizing: "border-box" }}>
              <div style={{ width: "70%", height: "100%", borderRadius: 3, background: K.white }} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 24, left: "50%", width: 220, height: 60, marginLeft: -110, borderRadius: 30, background: "#000" }} />
        <div style={{ position: "absolute", top: 120, left: 36, right: 36, bottom: 0 }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, background: "#05060A", opacity: escuro }} />
      </div>
    </div>
  );
};

// dedo/toque
const Toque: React.FC<{ x: number; y: number; tap?: number; f: number; op?: number }> = ({ x, y, tap, f, op = 1 }) => {
  const t = tap === undefined ? 0 : lin(f, tap, tap + 4) - lin(f, tap + 4, tap + 9);
  const r = tap === undefined ? 0 : lin(f, tap, tap + 14);
  return (
    <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, opacity: op }}>
      {tap !== undefined && f >= tap && <div style={{ position: "absolute", inset: -r * 50, borderRadius: "50%", border: `4px solid ${K.white}`, opacity: 1 - r }} />}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#FFFFFF55", border: `4px solid ${K.white}`, transform: `scale(${1 - t * 0.22})` }} />
    </div>
  );
};

// cabeçalho numerado dos sinais
const Sinal: React.FC<{ f: number; n: string; txt: string }> = ({ f, n, txt }) => (
  <Pop f={f} at={0} style={{ position: "absolute", top: 260, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 36px 16px 16px", borderRadius: 999, background: K.card, border: "2px solid #22252D" }}>
      <div style={{ width: 76, height: 76, borderRadius: "50%", background: K.cyan, color: K.bg, fontFamily: FONTE, fontWeight: 900, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <Txt s={44} w={900}>{txt}</Txt>
    </div>
  </Pop>
);

// ================= CENAS =================
// gancho: já começa com tudo na tela no quadro 0
const Isca: React.FC = () => (
  <Cena dur={75}>
    {(f) => {
      const n = Math.round(lin(f, 4, 40, 14, 2));
      const queda = 14 - n;
      const bate = (k: number) => (f >= k && f < k + 3 ? 1.06 : 1);
      return (
        <>
          <Frase f={f} at={-6} stagger={2} top={225} linhas={[L("Você está", 100), L("perdendo", 150, ["perdendo"]), L("cliente.", 150)]} />
          <Pop f={f} at={-4} style={{ position: "absolute", top: 700, left: 150 }}>
            <div style={{ width: 780, padding: "40px 46px", borderRadius: 44, background: K.card, border: "2px solid #22252D", boxSizing: "border-box" }}>
              <Txt s={34} c={K.muted} w={700}>Clientes novos esta semana</Txt>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 10 }}>
                <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 230, lineHeight: 1, letterSpacing: -10, color: K.white, transform: `scale(${bate(4 + Math.round(((14 - n) / 12) * 36))})`, transformOrigin: "left bottom" }}>{n}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 26px", borderRadius: 999, background: "#22252D", marginBottom: 30, opacity: queda > 0 ? 1 : 0 }}>
                  <svg width={34} height={34} viewBox="0 0 24 24">
                    <path d="M12 4v15M5 13l7 7 7-7" stroke={K.muted} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <Txt s={40} w={900} c={K.muted}>-{queda}</Txt>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 120, marginTop: 20 }}>
                {[14, 13, 11, 9, 7, 4, n].map((v, i) => (
                  <div key={i} style={{ flex: 1, height: `${(v / 14) * 100}%`, borderRadius: 14, background: i === 6 ? K.cyan : "#2A2D35" }} />
                ))}
              </div>
            </div>
          </Pop>
          <Frase f={f} at={42} stagger={2} top={1210} linhas={[L("e o problema não é", 74), L("o seu serviço.", 74, ["serviço."])]} />
          <Som s="impact" em={0} v={0.6} />
          {Array.from({ length: 12 }).map((_, i) => (
            <Som key={i} s="tick" em={4 + i * 3} v={0.28} />
          ))}
          <Som s="erro" em={40} v={0.35} />
          <Som s="whoosh" em={42} v={0.3} />
        </>
      );
    }}
  </Cena>
);

const Gancho: React.FC = () => (
  <Cena dur={84}>
    {(f) => {
      const sub = lin(f, 16, 26);
      return (
        <>
          <Frase f={f} at={0} top={420} linhas={[L("Sua empresa", 120)]} />
          <Frase f={f} at={9} top={560} linhas={[{ size: 280, p: [{ t: "é" }, { t: "boa.", cor: K.cyan }] }]} />
          <div style={{ position: "absolute", top: 862, left: 540 - 300 * sub, width: 600 * sub, height: 18, borderRadius: 9, background: K.cyan }} />
          <Pop f={f} at={28} style={{ position: "absolute", top: 1010, left: 160 }}>
            <Ficha f={f} at={34} nome="Sua Empresa" linha="Agenda cheia · clientes fiéis" />
          </Pop>
          <Som s="whoosh" em={0} v={0.4} />
          <Som s="impact" em={10} v={0.6} />
          <Som s="swipe" em={16} v={0.25} />
          <Som s="pop" em={28} v={0.4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Som key={i} s="estrela" em={34 + i * 4} v={0.3} />
          ))}
        </>
      );
    }}
  </Cena>
);

const Pequena: React.FC = () => (
  <Cena dur={96}>
    {(f) => (
      <>
        <Frase f={f} at={0} top={250} linhas={[L("Mas no celular,", 96)]} />
        <Frase f={f} at={40} top={370} linhas={[L("parece amadora.", 120, ["amadora."])]} />
        <Celular f={f} at={2} top={640}>
          <div style={{ paddingTop: 30 }}>
            <Ficha f={f} at={-30} nome="Sua Empresa" nota="2,1" acesas={2} apaga={14} largura={768} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 30 }}>
              {["Sem site", "Sem fotos", "Horário?", "Última postagem: 2021"].map((c, i) => (
                <Pop key={c} f={f} at={26 + i * 5}>
                  <Chip txt={c} />
                </Pop>
              ))}
            </div>
          </div>
        </Celular>
        <Som s="swipe" em={2} v={0.35} />
        {[0, 1, 2].map((i) => (
          <Som key={i} s="tick" em={14 + i * 5} v={0.3} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Som key={`p${i}`} s="pop" em={26 + i * 5} v={0.2} />
        ))}
        <Som s="erro" em={40} v={0.35} />
      </>
    )}
  </Cena>
);

const Tres: React.FC = () => (
  <Cena dur={60}>
    {(f) => (
      <>
        <Frase f={f} at={0} top={500} linhas={[{ size: 520, p: [{ t: "3", cor: K.cyan }] }]} />
        <Frase f={f} at={8} top={1060} stagger={2} linhas={[L("sinais de que você", 84), L("perde cliente", 84, ["cliente"])]} />
        <Som s="impact" em={0} v={0.6} />
        <Som s="whoosh" em={8} v={0.3} />
      </>
    )}
  </Cena>
);

const Busca: React.FC = () => (
  <Cena dur={165}>
    {(f) => {
      const termo = "barbearia perto de mim";
      const n = Math.floor(lin(f, 12, 56, 0, termo.length));
      const cursor = Math.floor(f / 8) % 2 === 0 && f < 60;
      const res = [
        { nome: "Barbearia Navalha", nota: "4,9", linha: "Aberto · 600 m" },
        { nome: "Studio Corte", nota: "4,8", linha: "Aberto · 900 m" },
        { nome: "Barba & Cia", nota: "4,8", linha: "Aberto · 1,2 km" },
      ];
      return (
        <>
          <Sinal f={f} n="1" txt="Ninguém te acha" />
          <Frase f={f} at={108} top={400} stagger={3} linhas={[{ size: 120, p: [{ t: "Você" }, { t: "não" }, { t: "aparece.", cor: K.cyan }] }]} />
          <Celular f={f} at={0} top={640}>
            <div style={{ height: 104, borderRadius: 52, background: "#1E2028", display: "flex", alignItems: "center", gap: 20, padding: "0 34px", marginTop: 20 }}>
              <Lupa size={44} cor={K.muted} />
              <Txt s={38} w={700}>
                {termo.slice(0, n)}
                <span style={{ opacity: cursor ? 1 : 0, color: K.cyan }}>|</span>
              </Txt>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 34 }}>
              {res.map((r, i) => (
                <Pop key={r.nome} f={f} at={62 + i * 7} y={60}>
                  <Ficha f={f} at={64 + i * 7} nome={r.nome} nota={r.nota} linha={r.linha} largura={768} />
                </Pop>
              ))}
              <Pop f={f} at={96} y={40}>
                <div style={{ padding: 30, borderRadius: 40, border: "3px dashed #3A3E48", display: "flex", alignItems: "center", gap: 24 }}>
                  <IconeLoja size={84} cor="#5A5F6B" fundo="#1A1C22" />
                  <div>
                    <Txt s={40} w={900} c="#6A6F7B">Sua Barbearia</Txt>
                    <Txt s={30} c="#6A6F7B">não encontrada</Txt>
                  </div>
                </div>
              </Pop>
            </div>
          </Celular>
          <Som s="swipe" em={0} v={0.3} />
          {Array.from({ length: 11 }).map((_, i) => (
            <Som key={i} s="tecla" em={12 + i * 4} v={0.22} />
          ))}
          {[0, 1, 2].map((i) => (
            <Som key={`r${i}`} s="pop" em={62 + i * 7} v={0.35} />
          ))}
          <Som s="erro" em={96} v={0.35} />
          <Som s="impact" em={108} v={0.4} />
        </>
      );
    }}
  </Cena>
);

const Posts: React.FC = () => (
  <Cena dur={155}>
    {(f) => {
      const tiles: { bg: string; c: string; t: string; ff: string; s: number; r: number; w?: number; it?: boolean; up?: boolean }[] = [
        { bg: "#F2F4F7", c: "#131418", t: "PROMOÇÃO!!!", ff: "Arial Black, sans-serif", s: 30, r: -6 },
        { bg: "#2A2D35", c: "#F2F4F7", t: "Bem-vindos", ff: "Georgia, serif", s: 40, r: 0, it: true },
        { bg: "#8A8F9C", c: "#0B0C11", t: "AGENDE JÁ", ff: "Courier New, monospace", s: 34, r: 0, w: 700 },
        { bg: "#1A1C22", c: "#00F0FF", t: "dicas de saúde", ff: "Times New Roman, serif", s: 36, r: 4 },
        { bg: "#E6E8EC", c: "#5A5F6B", t: "Feliz dia das mães", ff: "cursive", s: 34, r: -3, it: true },
        { bg: "#3A3E48", c: "#F2F4F7", t: "NOVIDADE", ff: "Impact, sans-serif", s: 52, r: 0 },
        { bg: "#131418", c: "#8A8F9C", t: "#tbt", ff: "Verdana, sans-serif", s: 54, r: 8, w: 700 },
        { bg: "#F2F4F7", c: "#3A3E48", t: "Horário de funcionamento", ff: "Verdana, sans-serif", s: 24, r: 0 },
        { bg: "#5A5F6B", c: "#F2F4F7", t: "OFERTA", ff: "Arial Black, sans-serif", s: 46, r: -10 },
      ];
      return (
        <>
          <Sinal f={f} n="2" txt="Cada post é de um jeito" />
          <Frase f={f} at={96} top={400} stagger={3} linhas={[{ size: 112, p: [{ t: "Parece" }, { t: "outra" }, { t: "empresa.", cor: K.cyan }] }]} />
          <Celular f={f} at={0} top={640}>
            <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "20px 10px 30px" }}>
              <div style={{ width: 130, height: 130, borderRadius: "50%", background: "#2A2D35", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconeLoja size={86} cor="#8A8F9C" fundo="transparent" />
              </div>
              <div>
                <Txt s={40} w={900}>@suaclinica</Txt>
                <div style={{ display: "flex", gap: 30, marginTop: 10 }}>
                  {["87 posts", "412 seguidores"].map((t) => (
                    <Txt key={t} s={28} c={K.muted}>{t}</Txt>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {tiles.map((t, i) => {
                const k = sp(f, 14 + i * 5, 9, 200);
                return (
                  <div key={i} style={{ aspectRatio: "1", background: t.bg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: `scale(${k})`, opacity: lin(k, 0, 0.3) }}>
                    <div style={{ fontFamily: t.ff, color: t.c, fontSize: t.s, fontWeight: t.w ?? 400, fontStyle: t.it ? "italic" : "normal", transform: `rotate(${t.r}deg)`, textAlign: "center", padding: 12, lineHeight: 1.1 }}>{t.t}</div>
                  </div>
                );
              })}
            </div>
          </Celular>
          <Som s="swipe" em={0} v={0.3} />
          {tiles.map((_, i) => (
            <Som key={i} s="pop" em={14 + i * 5} v={0.18} />
          ))}
          <Som s="glitch" em={96} v={0.35} />
        </>
      );
    }}
  </Cena>
);

const Menu: React.FC = () => (
  <Cena dur={175}>
    {(f) => {
      const itens = ["Início", "Sobre nós", "Nossa história", "Missão e valores", "Serviços", "Galeria", "Blog", "Notícias", "Depoimentos", "Trabalhe conosco", "Política de privacidade", "Termos de uso", "Mapa do site"];
      const aberto = sp(f, 26, 16, 160);
      const rolagem = interpolate(f, [70, 122], [0, 760], { ...clamp, easing: (t) => t * t * t });
      const dedoY = f < 20 ? lin(f, 4, 20, 1500, 830) : f < 70 ? 830 : 1300 - lin(f, 70, 122, 0, 400);
      const dedoX = f < 20 ? lin(f, 4, 20, 700, 860) : f < 70 ? 860 : 620;
      const desiste = lin(f, 128, 140);
      return (
        <>
          <Sinal f={f} n="3" txt="Cadê o WhatsApp?" />
          <Frase f={f} at={128} top={400} stagger={3} linhas={[{ size: 130, p: [{ t: "Ele" }, { t: "desiste.", cor: K.cyan }] }]} />
          <Celular f={f} at={0} top={640} escuro={desiste * 0.55}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 10px" }}>
              <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
                <IconeLoja size={70} />
                <Txt s={36} w={900}>Sua Loja</Txt>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ width: 52, height: 7, borderRadius: 4, background: K.white }} />
                ))}
              </div>
            </div>
            <div style={{ height: 300, borderRadius: 30, background: "#1A1C22", marginTop: 20 }} />
            <div style={{ height: 26, width: 500, borderRadius: 13, background: "#1E2028", marginTop: 30 }} />
            <div style={{ height: 26, width: 380, borderRadius: 13, background: "#1E2028", marginTop: 18 }} />
            {/* menu */}
            <div style={{ position: "absolute", top: -120, bottom: 0, right: 0, width: 640, background: "#16181E", transform: `translateX(${(1 - aberto) * 700}px)`, padding: "150px 40px 0", boxSizing: "border-box", overflow: "hidden" }}>
              <div style={{ transform: `translateY(${-rolagem}px)` }}>
                {itens.map((it, i) => (
                  <Pop key={it} f={f} at={32 + i * 2.5} y={20} origem="left">
                    <div style={{ padding: "26px 0", borderBottom: "2px solid #22252D" }}>
                      <Txt s={40} w={700}>{it}</Txt>
                    </div>
                  </Pop>
                ))}
              </div>
            </div>
          </Celular>
          <Toque f={f} x={dedoX + 0} y={dedoY} tap={22} op={1 - desiste} />
          <Som s="swipe" em={0} v={0.3} />
          <Som s="tap" em={22} v={0.5} />
          <Som s="whoosh" em={26} v={0.25} />
          {itens.slice(0, 8).map((_, i) => (
            <Som key={i} s="tick" em={32 + i * 3} v={0.15} />
          ))}
          <Som s="scrape" em={72} v={0.35} />
          <Som s="erro" em={128} v={0.4} />
        </>
      );
    }}
  </Cena>
);

const Notif: React.FC<{ f: number; at: number; app: string; tit: string; txt: string; zap?: boolean }> = ({ f, at, app, tit, txt, zap }) => {
  const p = sp(f, at, 13, 180);
  if (f < at) return null;
  return (
    <div style={{ transform: `translateY(${(1 - p) * -160}px)`, opacity: lin(p, 0, 0.4), padding: "16px 22px", borderRadius: 32, background: "#22252D", border: "2px solid #2E323B", display: "flex", gap: 20, alignItems: "center" }}>
      <div style={{ width: 72, height: 72, borderRadius: 20, background: zap ? K.lime : K.cyan, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {zap ? <IconeZap size={54} cor={K.bg} /> : <Lupa size={50} cor={K.bg} />}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Txt s={30} w={900}>{app} · {tit}</Txt>
          <Txt s={24} c={K.muted}>agora</Txt>
        </div>
        <Txt s={28} c="#C9CDD6" style={{ marginTop: 4 }}>{txt}</Txt>
      </div>
    </div>
  );
};

const Virada: React.FC = () => (
  <Cena dur={210}>
    {(f) => {
      const selo = sp(f, 76, 9, 200);
      return (
        <>
          <Frase f={f} at={12} top={250} stagger={3} linhas={[L("Agora, do tamanho", 92), L("que ela é.", 128, ["é."])]} />
          <Celular f={f} at={14} top={640}>
            <div style={{ height: 230, borderRadius: 36, background: K.cyan, position: "relative", overflow: "hidden", marginTop: 10 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: K.bg, opacity: 0.08, left: -60 + i * 220, top: i % 2 ? 60 : -120 }} />
              ))}
              <Txt s={40} w={900} c={K.bg} style={{ position: "absolute", left: 34, bottom: 28 }}>suaempresa.com.br</Txt>
            </div>
            <div style={{ marginTop: 30, padding: "0 8px" }}>
              <Txt s={56} w={900}>Sua Empresa</Txt>
              <div style={{ marginTop: 18 }}>
                <Estrelas f={f} at={40} size={70} />
              </div>
              <div style={{ marginTop: 18, transform: `scale(${selo})`, transformOrigin: "left center", opacity: lin(selo, 0, 0.3) }}>
                <Txt s={46} w={900} c={K.cyan} style={{ letterSpacing: 2 }}>100% NO GOOGLE</Txt>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 34 }}>
                <Pop f={f} at={88}>
                  <Chip txt="Site" cor={K.cyan} fundo="#00F0FF1F" size={34} />
                </Pop>
                <Pop f={f} at={92}>
                  <Chip txt="Rota" cor={K.white} size={34} />
                </Pop>
                <Pop f={f} at={96}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 30px", borderRadius: 999, background: K.lime }}>
                    <IconeZap size={40} cor={K.bg} />
                    <Txt s={34} w={900} c={K.bg}>WhatsApp</Txt>
                  </div>
                </Pop>
              </div>
            </div>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              <Notif f={f} at={140} app="WhatsApp" tit="Novo cliente" txt="Oi! Vi seu site, tem horário?" zap />
              <Notif f={f} at={112} app="Google" tit="Nova busca" txt="Alguém achou sua empresa" />
            </div>
          </Celular>
          <Cortina f={f} />
          <Som s="whoosh" em={0} v={0.5} />
          <Som s="riser" em={4} v={0.2} />
          <Som s="swipe" em={14} v={0.3} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Som key={i} s="estrela" em={40 + i * 4} v={0.35} />
          ))}
          <Som s="glint" em={76} v={0.45} />
          {[88, 92, 96].map((t) => (
            <Som key={t} s="pop" em={t} v={0.3} />
          ))}
          {[112, 140].map((t) => (
            <Som key={t} s="ding" em={t} v={0.4} />
          ))}
        </>
      );
    }}
  </Cena>
);

const Sincero: React.FC = () => (
  <Cena dur={108}>
    {(f) => {
      const x = f < 56 ? 760 : f < 78 ? lin(f, 56, 66, 760, 720) : lin(f, 78, 88, 720, 360);
      const sim = f >= 92;
      return (
        <>
          <Pop f={f} at={0} style={{ position: "absolute", top: 400, width: W, display: "flex", justifyContent: "center" }}>
            <Chip txt="Seja sincero:" cor={K.bg} fundo={K.cyan} size={44} />
          </Pop>
          <Frase f={f} at={8} top={560} stagger={4} linhas={[L("Um cliente novo", 104), L("confiaria", 170, ["confiaria"]), L("em você?", 120)]} />
          <div style={{ position: "absolute", top: 1180, width: W, display: "flex", justifyContent: "center", gap: 40 }}>
            {["Sim", "Não"].map((t, i) => (
              <Pop key={t} f={f} at={46 + i * 4}>
                <div style={{ width: 320, height: 140, borderRadius: 999, background: t === "Sim" && sim ? K.cyan : K.card, border: `3px solid ${t === "Sim" && sim ? K.cyan : "#2A2D35"}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t === "Sim" ? 1 + (lin(f, 92, 96) - lin(f, 96, 102)) * 0.1 : 1})` }}>
                  <Txt s={60} w={900} c={t === "Sim" && sim ? K.bg : K.white}>{t}</Txt>
                </div>
              </Pop>
            ))}
          </div>
          {f > 52 && <Toque f={f} x={x} y={1290} tap={92} />}
          <Som s="pop" em={0} v={0.4} />
          <Som s="whoosh" em={8} v={0.25} />
          <Som s="pop" em={46} v={0.3} />
          <Som s="pop" em={50} v={0.3} />
          <Som s="tap" em={92} v={0.5} />
          <Som s="check" em={93} v={0.4} />
        </>
      );
    }}
  </Cena>
);

const Cta: React.FC = () => (
  <Cena dur={147} semSaida>
    {(f) => {
      const palavra = "SITE";
      const n = Math.floor(lin(f, 22, 34, 0, 4));
      const enviado = f >= 40;
      const tecla = sp(f, 8, 8, 200);
      return (
        <>
          <Frase f={f} at={0} top={250} linhas={[L("Comenta", 130)]} />
          <div style={{ position: "absolute", top: 420, width: W, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `scale(${tecla}) rotate(${(1 - tecla) * -12}deg)`, opacity: lin(tecla, 0, 0.3), padding: "6px 60px 18px", borderRadius: 40, background: K.cyan, borderBottom: "16px solid #00B8C4" }}>
              <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 210, color: K.bg, letterSpacing: -6, lineHeight: 1.05 }}>SITE</div>
            </div>
          </div>
          {/* comentário */}
          <div style={{ position: "absolute", top: 790, left: 110, width: 860 }}>
            <Pop f={f} at={42} y={30} origem="left">
              <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 26, opacity: enviado ? 1 : 0 }}>
                <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#2A2D35" }} />
                <div>
                  <Txt s={28} c={K.muted} w={700}>você · agora</Txt>
                  <Txt s={42} w={900}>SITE</Txt>
                </div>
              </div>
            </Pop>
            <Pop f={f} at={14} y={30}>
              <div style={{ height: 110, borderRadius: 55, background: K.card, border: "2px solid #2A2D35", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px 0 40px" }}>
                <Txt s={36} c={n === 0 || enviado ? "#5A5F6B" : K.white} w={700}>{enviado ? "Adicione um comentário..." : n === 0 ? "Adicione um comentário..." : palavra.slice(0, n)}</Txt>
                <div style={{ width: 76, height: 76, borderRadius: "50%", background: n === 4 && !enviado ? K.cyan : "#22252D", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={36} height={36} viewBox="0 0 24 24">
                    <path d="M4 12l16-8-6 16-2.5-6.5z" fill={n === 4 && !enviado ? K.bg : "#5A5F6B"} />
                  </svg>
                </div>
              </div>
            </Pop>
          </div>
          <Frase f={f} at={54} top={1080} stagger={3} linhas={[L("que eu te mostro", 76), L("como ficaria o seu.", 76, ["seu."])]} />
          <Pop f={f} at={80} style={{ position: "absolute", top: 1290, width: W, display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 38px 18px 22px", borderRadius: 999, background: K.lime }}>
              <Check size={48} cor={K.bg} />
              <Txt s={40} w={900} c={K.bg}>Garantia de 7 dias</Txt>
            </div>
          </Pop>
          <div style={{ opacity: lin(f, 96, 110) }}>
            <Assinatura larg={280} top={1430} op={1} />
          </div>
          <Som s="whoosh" em={0} v={0.35} />
          <Som s="impact" em={8} v={0.55} />
          {[22, 25, 28, 31].map((t) => (
            <Som key={t} s="tecla" em={t} v={0.3} />
          ))}
          <Som s="tap" em={38} v={0.45} />
          <Som s="pop" em={42} v={0.4} />
          <Som s="check" em={80} v={0.45} />
          <Som s="shimmer" em={96} v={0.25} />
        </>
      );
    }}
  </Cena>
);

const COMP: Record<string, React.FC> = { isca: Isca, gancho: Gancho, pequena: Pequena, tres: Tres, busca: Busca, posts: Posts, menu: Menu, virada: Virada, sincero: Sincero, cta: Cta };

export const ReelPresenca3Video: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const ctaIni = INI[CENAS3.length - 1];
  return (
    <AbsoluteFill style={{ background: K.bg, fontFamily: FONTE }}>
      <Circuitos />
      {CENAS3.map((c, i) => {
        const C = COMP[c.id];
        return (
          <Sequence key={c.id} from={INI[i]} durationInFrames={c.dur}>
            <C />
          </Sequence>
        );
      })}
      {f < ctaIni && <Assinatura larg={170} top={110} op={0.75} />}
    </AbsoluteFill>
  );
};

export const CapaPresenca3: React.FC = () => {
  useFonts();
  const f = 60;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Circuitos />
      <Frase f={200} at={0} top={330} linhas={[L("Sua empresa é", 110), L("boa.", 250, ["boa."])]} />
      <Pop f={200} at={0} style={{ position: "absolute", top: 900, left: 160 }}>
        <Ficha f={f} at={-40} nome="Sua Empresa" nota="2,1" acesas={2} apaga={0} />
      </Pop>
      <Frase f={200} at={0} top={1170} linhas={[L("Mas no celular,", 84), L("parece amadora.", 100, ["amadora."])]} />
      <Assinatura larg={220} top={130} op={0.9} />
    </AbsoluteFill>
  );
};

export const Presenca3Comp: React.FC = () => (
  <>
    <Composition id="ReelPresenca3" component={ReelPresenca3Video} durationInFrames={TOTAL3} fps={FPS} width={1080} height={1920} />
    <Still id="CapaPresenca3" component={CapaPresenca3} width={1080} height={1920} />
  </>
);
