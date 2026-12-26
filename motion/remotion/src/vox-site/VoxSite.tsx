// "Por que um negócio bom perde cliente no celular" — explainer estilo colagem/Vox, 30s, 1080x1920.
// Camadas recortadas com sombra, palavra gigante ciano atrás do sujeito, câmera em parallax,
// legendas palavra por palavra. Lima (#D4FF24) só na notificação do WhatsApp (cena 3).
import React from 'react';
import { AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, clamp01, easeInCubic, easeOutCubic, prog } from '../brand';
import { CAPTIONS } from './captions';

const FPS = 30;
const LIME = '#D4FF24';
const MONO = "'JetBrains Mono', monospace";
const SHADOW = 'drop-shadow(0 30px 40px rgba(0,0,0,0.55)) drop-shadow(0 6px 12px rgba(0,0,0,0.35))';

// cenas em segundos
export const SCENES = [
  { id: 'gancho', from: 0, to: 4.9 },
  { id: 'dor', from: 4.9, to: 12.3 },
  { id: 'virada', from: 12.3, to: 22.6 },
  { id: 'fecho', from: 22.6, to: 30 },
] as const;
export const DURATION = 30 * FPS;

// ───────── base
const Dots: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: BRAND.bg }}>
    <AbsoluteFill
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.4px, transparent 1.6px)',
        backgroundSize: '34px 34px',
        backgroundPosition: `0px ${-f * 0.4}px`,
      }}
    />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 55% at 50% 40%, rgba(0,240,255,0.07), transparent 70%)' }} />
  </AbsoluteFill>
);

// camada com parallax: depth 0 = fundo, 1 = frente
const Layer: React.FC<{ p: number; depth: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ p, depth, children, style }) => {
  const y = (0.5 - p) * 90 * depth;
  const x = (p - 0.5) * 24 * depth;
  const s = 1 + 0.07 * p * (0.4 + depth);
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, ...style }}>
      {children}
    </AbsoluteFill>
  );
};

// palavra gigante ciano atrás do sujeito
const Giant: React.FC<{ text: string; top: number; size: number; f: number; at: number; letter?: number }> = ({ text, top, size, f, at, letter = -6 }) => {
  const e = easeOutCubic(prog(f, at, at + 14));
  return (
    <div
      style={{
        position: 'absolute', top, left: -40, right: -40, textAlign: 'center', fontFamily: BRAND.font, fontWeight: 900,
        fontSize: size, lineHeight: 0.9, letterSpacing: letter, color: BRAND.cyan,
        textShadow: '0 0 30px rgba(0,240,255,0.45), 0 0 90px rgba(0,240,255,0.25)',
        opacity: e, transform: `translateY(${(1 - e) * 80}px) scale(${0.9 + 0.1 * e})`,
      }}
    >
      {text}
    </div>
  );
};

// recorte com entrada rápida que freia
const Cut: React.FC<{ src: string; f: number; at: number; style: React.CSSProperties; from?: 'left' | 'right' | 'bottom' }> = ({ src, f, at, style, from = 'bottom' }) => {
  const e = easeOutCubic(prog(f, at, at + 16));
  const off = (1 - e) * 220;
  const t = from === 'left' ? `translateX(${-off}px)` : from === 'right' ? `translateX(${off}px)` : `translateY(${off}px)`;
  return <Img src={staticFile(src)} style={{ position: 'absolute', filter: SHADOW, opacity: e, transform: t, ...style }} />;
};

const Tag: React.FC<{ n: string; t: string; f: number; at: number }> = ({ n, t, f, at }) => {
  const e = easeOutCubic(prog(f, at, at + 12));
  return (
    <div style={{ position: 'absolute', top: 270, left: 80, fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: BRAND.white, opacity: 0.8 * e }}>
      <span style={{ color: BRAND.cyan }}>{n}</span> · {t}
    </div>
  );
};

// ───────── celular na mão (tela atrás do recorte, que tem a tela vazada)
// tela no PNG: x 49–683, y 30–1358 de 1153x1738
const HandPhone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const k = w / 1153;
  return (
    <div style={{ position: 'absolute', width: w, height: 1738 * k, ...style }}>
      <div style={{ position: 'absolute', left: 49 * k, top: 30 * k, width: 635 * k, height: 1329 * k, borderRadius: 80 * k, overflow: 'hidden', background: '#fff' }}>
        {children}
      </div>
      <Img src={staticFile('vox/mao-celular.png')} style={{ position: 'absolute', inset: 0, width: '100%', filter: SHADOW }} />
    </div>
  );
};

// página amadora (cena 1)
const Amadora: React.FC = () => (
  <div style={{ width: '100%', height: '100%', background: '#e9e6df', fontFamily: 'Times New Roman, serif', color: '#333', padding: '70px 18px 0', boxSizing: 'border-box' }}>
    <div style={{ fontSize: 22, fontWeight: 700, textAlign: 'center' }}>minha loja oficial!!!</div>
    <div style={{ marginTop: 14, height: 150, background: '#bbb', filter: 'blur(3px)', backgroundImage: `url(${staticFile('vox/concorrente.jpg')})`, backgroundSize: 'cover', opacity: 0.5 }} />
    <div style={{ marginTop: 12, fontSize: 15, lineHeight: 1.3 }}>Pagina em construção... chama no zap pra saber os preços e horarios</div>
    <div style={{ marginTop: 14, border: '2px dashed #999', padding: 10, fontSize: 14, textAlign: 'center', color: '#888' }}>imagem não encontrada</div>
    <div style={{ marginTop: 12, fontSize: 14, color: '#00e', textDecoration: 'underline' }}>clique aqui</div>
  </div>
);

// site profissional (cena 3)
const Profissional: React.FC = () => (
  <div style={{ width: '100%', height: '100%', position: 'relative', background: '#0b0b0b' }}>
    <Img src={staticFile('stories/papeldeparederj-mobile.webp')} style={{ width: '100%' }} />
  </div>
);

// ───────── cena 1 · gancho
const Gancho: React.FC<{ f: number; p: number }> = ({ f, p }) => (
  <>
    <Layer p={p} depth={0.15}>
      <Tag n="01" t="O PROBLEMA" f={f} at={2} />
      <Giant text="AMADOR" top={460} size={215} f={f} at={4} />
    </Layer>
    <Layer p={p} depth={0.5}>
      <Cut src="vox/dona.png" f={f} at={0} style={{ left: 150, top: 560, width: 760 }} />
    </Layer>
    <Layer p={p} depth={1}>
      <HandPhone w={420} style={{ left: 640, top: 900, transform: `rotate(-7deg) translateX(${(1 - easeOutCubic(prog(f, 10, 28))) * 400}px)` }}>
        <Amadora />
      </HandPhone>
    </Layer>
  </>
);

// ───────── cena 2 · dor (Google → mapa → manchete)
const Mapa: React.FC<{ f: number }> = ({ f }) => {
  const comp = easeOutCubic(prog(f, 3.7 * FPS, 3.7 * FPS + 14));
  const sua = easeOutCubic(prog(f, 2.5 * FPS, 2.5 * FPS + 14));
  return (
    <div style={{ position: 'absolute', left: 90, top: 660, width: 900, height: 700, borderRadius: 36, overflow: 'hidden', background: '#121520', boxShadow: '0 40px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)' }}>
      {/* ruas */}
      <svg width="900" height="700" style={{ position: 'absolute', inset: 0 }}>
        {[...Array(9)].map((_, i) => (
          <line key={`h${i}`} x1={0} y1={40 + i * 80 + (i % 2) * 12} x2={900} y2={60 + i * 78} stroke="#1E2333" strokeWidth={i % 3 === 0 ? 14 : 6} />
        ))}
        {[...Array(8)].map((_, i) => (
          <line key={`v${i}`} x1={60 + i * 120} y1={0} x2={30 + i * 125} y2={700} stroke="#1E2333" strokeWidth={i % 3 === 1 ? 14 : 6} />
        ))}
        <path d="M0 520 C 250 470, 420 600, 900 430" stroke="#1B2A3A" strokeWidth={34} fill="none" />
      </svg>
      {/* sua empresa: pino apagado */}
      <div style={{ position: 'absolute', left: 170, top: 210, opacity: sua, transform: `scale(${0.6 + 0.4 * sua})`, textAlign: 'center' }}>
        <div style={{ width: 70, height: 70, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: '#3A4152', margin: '0 auto' }} />
        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: '#8A93A6', background: '#1a1f2b', padding: '6px 12px', borderRadius: 8 }}>SUA EMPRESA · SEM SITE</div>
      </div>
      {/* concorrente: pino aceso + foto */}
      <div style={{ position: 'absolute', left: 520, top: 120, opacity: comp, transform: `translateY(${(1 - comp) * 60}px)` }}>
        <Img src={staticFile('vox/concorrente.jpg')} style={{ width: 300, height: 190, objectFit: 'cover', borderRadius: 18, boxShadow: '0 20px 40px rgba(0,0,0,0.6), 0 0 0 3px rgba(0,240,255,0.7)' }} />
        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: BRAND.cyan }}>CONCORRENTE ★★★★★</div>
        <div style={{ width: 70, height: 70, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: BRAND.cyan, margin: '18px 0 0 110px', boxShadow: '0 0 30px rgba(0,240,255,0.7)' }} />
      </div>
    </div>
  );
};

const Busca: React.FC<{ f: number }> = ({ f }) => {
  const q = 'loja perto de mim';
  const n = Math.floor(clamp01((f - 0.4 * FPS) / (1.2 * FPS)) * q.length);
  const e = easeOutCubic(prog(f, 0, 14));
  return (
    <div style={{ position: 'absolute', left: 140, top: 520, width: 800, height: 96, borderRadius: 48, background: '#F4FBFF', display: 'flex', alignItems: 'center', padding: '0 34px', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', opacity: e, transform: `translateY(${(1 - e) * -60}px)`, fontFamily: 'Inter, sans-serif', fontSize: 38, color: '#1b1f2a' }}>
      <span style={{ fontSize: 34, marginRight: 22, color: '#6b7385' }}>⌕</span>
      {q.slice(0, n)}
      <span style={{ width: 3, height: 40, background: '#1b1f2a', marginLeft: 4, opacity: f % 20 < 10 ? 1 : 0 }} />
    </div>
  );
};

const Manchete: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const e = easeOutCubic(prog(f, at, at + 14));
  return (
    <div style={{ position: 'absolute', left: 60, top: 1080, width: 960, padding: '26px 36px', background: '#F1EEE6', borderRadius: 6, transform: `rotate(-2.5deg) translateX(${(1 - e) * 1100}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.55)', fontFamily: 'Georgia, serif', color: '#1b1d24' }}>
      <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: '#6b6a66', borderBottom: '2px solid #1b1d24', paddingBottom: 10 }}>EDIÇÃO DE HOJE · NEGÓCIOS</div>
      <div style={{ marginTop: 14, fontSize: 58, fontWeight: 700, lineHeight: 1.05 }}>Cliente não acha a empresa e fecha com o concorrente</div>
    </div>
  );
};

const Dor: React.FC<{ f: number; p: number }> = ({ f, p }) => {
  const swap = easeInCubic(prog(f, 3.6 * FPS, 4.0 * FPS));
  return (
    <>
      <Layer p={p} depth={0.15}>
        <Tag n="02" t="A DOR" f={f} at={2} />
        <div style={{ opacity: 1 - swap }}>
          <Giant text="GOOGLE" top={300} size={230} f={f} at={4} />
        </div>
        <div style={{ opacity: swap }}>
          <Giant text="CONCORRENTE" top={330} size={118} f={f} at={3.7 * FPS} letter={-3} />
        </div>
      </Layer>
      <Layer p={p} depth={0.45}>
        <Mapa f={f} />
        <Busca f={f} />
      </Layer>
      <Layer p={p} depth={0.8}>
        <Cut src="vox/cliente-duvida.png" f={f} at={6} from="left" style={{ left: -230, top: 1000, width: 960 }} />
      </Layer>
      <Layer p={p} depth={1}>
        <Manchete f={f} at={5.5 * FPS} />
      </Layer>
    </>
  );
};

// ───────── cena 3 · virada
const Virada: React.FC<{ f: number; p: number }> = ({ f, p }) => {
  const notif = easeOutCubic(prog(f, 2.9 * FPS, 2.9 * FPS + 12));
  const num = easeOutCubic(prog(f, 5.2 * FPS, 5.2 * FPS + 16));
  return (
    <>
      <Layer p={p} depth={0.15}>
        <Tag n="03" t="A VIRADA" f={f} at={2} />
        <div style={{ opacity: 1 - easeInCubic(prog(f, 4.8 * FPS, 5.2 * FPS)) }}>
          <Giant text="SITE" top={330} size={330} f={f} at={1.4 * FPS} letter={-8} />
          <Giant text="PRÓPRIO" top={620} size={150} f={f} at={1.8 * FPS} letter={-3} />
        </div>
        <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: BRAND.font, fontWeight: 900, color: BRAND.cyan, fontSize: 560, lineHeight: 0.9, textShadow: '0 0 40px rgba(0,240,255,0.45), 0 0 120px rgba(0,240,255,0.25)', opacity: num, transform: `scale(${0.85 + 0.15 * num})` }}>
          5<span style={{ fontSize: 300, verticalAlign: 'top', marginLeft: 10 }}>★</span>
        </div>
        <div style={{ position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: BRAND.white, opacity: num }}>
          ESTRELAS · 100% NO GOOGLE
        </div>
      </Layer>
      <Layer p={p} depth={0.6}>
        <Cut src="vox/cliente-feliz.png" f={f} at={0} from="left" style={{ left: -40, top: 960, width: 780 }} />
      </Layer>
      <Layer p={p} depth={1}>
        <HandPhone w={400} style={{ left: 640, top: 1000, transform: `rotate(6deg) translateX(${(1 - easeOutCubic(prog(f, 8, 26))) * 400}px)` }}>
          <Profissional />
        </HandPhone>
        {/* notificação: único uso do lima */}
        <div style={{ position: 'absolute', left: 520, top: 1010, opacity: notif, transform: `translateY(${(1 - notif) * -40}px) scale(${0.8 + 0.2 * notif})`, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 26px', borderRadius: 26, background: '#F4FBFF', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', fontFamily: 'Inter, sans-serif' }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: LIME, boxShadow: `0 0 18px ${LIME}` }} />
          <div style={{ fontSize: 28, fontWeight: 700, color: '#141821' }}>Nova mensagem</div>
          <div style={{ fontSize: 24, color: '#5d6577' }}>WhatsApp</div>
        </div>
      </Layer>
    </>
  );
};

// ───────── cena 4 · fechamento
const Fecho: React.FC<{ f: number; p: number }> = ({ f, p }) => {
  const word = 'SITE';
  const n = Math.floor(clamp01((f - 1.1 * FPS) / (0.6 * FPS)) * word.length);
  const box = easeOutCubic(prog(f, 8, 22));
  const sig = easeOutCubic(prog(f, 3.2 * FPS, 3.2 * FPS + 16));
  return (
    <>
      <Layer p={p} depth={0.15}>
        <Giant text="SITE" top={360} size={340} f={f} at={2} letter={-8} />
      </Layer>
      <Layer p={p} depth={0.55}>
        <Cut src="vox/dona-feliz.png" f={f} at={0} style={{ left: 200, top: 560, width: 560 }} />
      </Layer>
      <Layer p={p} depth={1}>
        {/* caixa de comentário */}
        <div style={{ position: 'absolute', left: 110, top: 1080, width: 860, height: 104, borderRadius: 52, background: 'rgba(20,24,33,0.92)', border: '2px solid rgba(0,240,255,0.55)', display: 'flex', alignItems: 'center', padding: '0 36px', gap: 22, boxShadow: '0 30px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,240,255,0.2)', opacity: box, transform: `translateY(${(1 - box) * 80}px)`, fontFamily: 'Inter, sans-serif' }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: 'linear-gradient(135deg,#2a3242,#1a1f2b)' }} />
          <div style={{ fontSize: 42, fontWeight: 800, color: BRAND.white, letterSpacing: 2 }}>
            {word.slice(0, n)}
            <span style={{ display: 'inline-block', width: 3, height: 42, background: BRAND.cyan, marginLeft: 4, opacity: f % 20 < 10 ? 1 : 0 }} />
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 30, fontWeight: 700, color: BRAND.cyan }}>Publicar</div>
        </div>
        <div style={{ position: 'absolute', top: 1220, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: easeOutCubic(prog(f, 4.7 * FPS, 4.7 * FPS + 12)) }}>
          <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: BRAND.white, padding: '10px 20px', border: '1px solid rgba(244,251,255,0.35)', borderRadius: 10, background: 'rgba(11,12,17,0.92)' }}>GARANTIA DE 7 DIAS</div>
        </div>
      </Layer>
      {/* assinatura: logo real, pequena */}
      <div style={{ position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: sig }}>
        <Img src={staticFile('logo-neon.png')} style={{ width: 58 }} />
        <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 7, color: BRAND.white }}>BARONESLABS</span>
      </div>
    </>
  );
};

// ───────── legendas palavra por palavra
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const line = CAPTIONS.find((l) => t >= l.from && t < l.to);
  if (!line) return null;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1440, textAlign: 'center', fontFamily: BRAND.font, fontSize: 50, fontWeight: 700, lineHeight: 1.2, textShadow: '0 4px 18px rgba(0,0,0,0.9)' }}>
      {line.words.map((w, i) => {
        const e = easeOutCubic(clamp01((t - w.t) / 0.12));
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: 14, color: w.k ? BRAND.cyan : BRAND.white, opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// grão de filme quase imperceptível
const Grain: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {new Array(500).fill(0).map((_, i) => (
      <div key={i} style={{ position: 'absolute', left: random(`vx${i}`) * 1080, top: random(`vy${i}`) * 1920, width: 2, height: 2, background: '#fff', opacity: 0.02 + random(`vo${i}`) * 0.03 }} />
    ))}
  </AbsoluteFill>
);

const SCENE_EL = { gancho: Gancho, dor: Dor, virada: Virada, fecho: Fecho };

export const VoxSite: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white, overflow: 'hidden' }}>
      <Dots f={f} />
      {SCENES.map((s, i) => {
        const a = s.from * FPS;
        const b = s.to * FPS;
        const last = i === SCENES.length - 1;
        if (f < a - 2 || (!last && f > b + 10)) return null;
        const lf = f - a;
        const p = clamp01(lf / (b - a));
        // transição: a cena que sai é atravessada pela câmera; a que entra freia
        const inE = i === 0 ? 1 : easeOutCubic(prog(f, a, a + 16));
        const outE = last ? 0 : easeInCubic(prog(f, b - 6, b + 10));
        const El = SCENE_EL[s.id];
        return (
          <AbsoluteFill key={s.id} style={{ opacity: inE * (1 - outE), transform: `scale(${(0.9 + 0.1 * inE) * (1 + 0.5 * outE)})`, filter: outE > 0 ? `blur(${outE * 10}px)` : undefined }}>
            <El f={lf} p={p} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 68%, rgba(11,12,17,0.75) 82%, rgba(11,12,17,0.9))' }} />
      <Captions t={t} />
      <Grain />
      {withAudio ? <Audio src={staticFile('vox/narracao.mp3')} /> : null}
    </AbsoluteFill>
  );
};
