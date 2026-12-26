// V2 — mesmo roteiro e narração, com ritmo de reel: 16 momentos de ~1,5–2,5s,
// transição em chicote com borrão de movimento, texto gigante entrando letra a letra,
// muitos objetos recortados entrando rápido e freando, número rolando e palavra em cascata.
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, clamp01, easeInCubic, easeOutCubic, prog } from '../brand';

const FPS = 30;
const LIME = '#D4FF24';
const MONO = "'JetBrains Mono', monospace";
const SHADOW = 'drop-shadow(0 30px 40px rgba(0,0,0,0.6)) drop-shadow(0 6px 12px rgba(0,0,0,0.4))';
const GLOW = '0 0 28px rgba(0,240,255,0.55), 0 0 90px rgba(0,240,255,0.3)';
export const MAIN_V2 = 30 * FPS;
export const OUTRO_V2 = 2 * FPS; // encerramento-baroneslabs.mp4 (2 s)
export const DURATION_V2 = MAIN_V2 + OUTRO_V2;

// ───────── movimento
// entra rápido e freia (sem quicar)
const brake = (f: number, at: number, len = 12) => spring({ frame: f - at, fps: FPS, config: { damping: 200, stiffness: 210, mass: 0.55 }, durationInFrames: len });
// entra com um leve passo a mais (objetos)
const pop = (f: number, at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 12, stiffness: 190, mass: 0.6 } });
const shake = (f: number, at: number, amp = 26, len = 10) => {
  const k = clamp01(1 - (f - at) / len);
  if (f < at || k <= 0) return { x: 0, y: 0 };
  return { x: (random(`sx${f}`) - 0.5) * 2 * amp * k, y: (random(`sy${f}`) - 0.5) * 2 * amp * k };
};
const S = (t: number) => Math.round(t * FPS);

// ───────── tipografia
type W = [string, number, boolean?]; // palavra, segundo, destaque
const Small: React.FC<{ words: W[]; t: number; top?: number; size?: number; width?: number }> = ({ words, t, top = 250, size = 58, width = 920 }) => (
  <div style={{ position: 'absolute', top, left: 80, width, fontFamily: BRAND.font, fontWeight: 650, fontSize: size, lineHeight: 1.1, letterSpacing: -1, color: BRAND.white, textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>
    {words.map(([w, at, k], i) => {
      const e = easeOutCubic(clamp01((t - at + 0.03) / 0.14));
      return (
        <span key={i} style={{ display: 'inline-block', marginRight: size * 0.26, color: k ? BRAND.cyan : BRAND.white, opacity: e, transform: `translateY(${(1 - e) * 26}px)`, filter: e < 1 ? `blur(${(1 - e) * 8}px)` : undefined }}>
          {w}
        </span>
      );
    })}
  </div>
);

// palavra gigante: letras sobem uma a uma com borrão
// largura estimada da Inter Display Black, para a palavra nunca estourar a tela
const em = (c: string) => ('MW'.includes(c) ? 0.9 : 'I1 '.includes(c) ? 0.34 : 'J'.includes(c) ? 0.55 : 0.7);
const fit = (text: string, size: number, max = 960) => Math.min(size, max / (text.split('').reduce((a, c) => a + em(c), 0) - 0.045 * text.length));
const Big: React.FC<{ text: string; f: number; at: number; size: number; top?: number; left?: number; center?: boolean; color?: string; stamp?: boolean }> = ({ text, f, at, size: want, top = 300, left = 60, center, color = BRAND.cyan, stamp }) => {
  const size = fit(text, want);
  const letters = text.split('');
  return (
    <div style={{ position: 'absolute', top, left: center ? 0 : left, right: center ? 0 : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', fontFamily: BRAND.font, fontWeight: 900, fontSize: size, lineHeight: 0.88, letterSpacing: -size * 0.045, color, textShadow: color === BRAND.cyan ? GLOW : undefined }}>
      {letters.map((c, i) => {
        if (stamp) {
          const e = brake(f, at, 8);
          return <span key={i} style={{ display: 'inline-block', opacity: clamp01(e * 2), transform: `scale(${2.2 - 1.2 * e})` }}>{c === ' ' ? '\u00a0' : c}</span>;
        }
        const e = brake(f, at + i * 1.2, 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: clamp01(e * 1.6), transform: `translateY(${(1 - e) * size * 0.7}px) rotate(${(1 - e) * 8}deg)`, filter: e < 0.98 ? `blur(${(1 - e) * 14}px)` : undefined }}>
            {c === ' ' ? '\u00a0' : c}
          </span>
        );
      })}
    </div>
  );
};

// ───────── objetos
const Prop: React.FC<{ src: string; f: number; at: number; x: number; y: number; w: number; rot?: number; from?: [number, number]; bob?: number; style?: React.CSSProperties }> = ({ src, f, at, x, y, w, rot = 0, from = [0, 300], bob = 10, style }) => {
  const e = pop(f, at);
  const fl = Math.sin((f + x) / 14) * bob;
  return (
    <Img src={staticFile(src)} style={{ position: 'absolute', left: x + (1 - e) * from[0], top: y + (1 - e) * from[1] + fl, width: w, opacity: clamp01(e * 2), transform: `rotate(${rot + (1 - e) * 25 + Math.sin(f / 20 + x) * 3}deg) scale(${0.6 + 0.4 * e})`, filter: SHADOW, ...style }} />
  );
};

const Chip: React.FC<{ f: number; at: number; x: number; y: number; rot?: number; children: React.ReactNode; dark?: boolean; size?: number }> = ({ f, at, x, y, rot = 0, children, dark, size = 30 }) => {
  const e = pop(f, at);
  return (
    <div style={{ position: 'absolute', left: x, top: y + Math.sin((f + x) / 12) * 6, opacity: clamp01(e * 2), transform: `rotate(${rot}deg) scale(${0.4 + 0.6 * e})`, padding: '16px 24px', borderRadius: 22, background: dark ? 'rgba(20,24,33,0.95)' : '#F4FBFF', color: dark ? BRAND.white : '#141821', border: dark ? '1.5px solid rgba(0,240,255,0.5)' : undefined, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: size, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

const Stars: React.FC<{ f: number; at: number; x: number; y: number; size: number; gap?: number }> = ({ f, at, x, y, size, gap = 6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const e = pop(f, at + i * 3.5);
      return <span key={i} style={{ fontSize: size, lineHeight: 1, color: BRAND.cyan, textShadow: GLOW, opacity: clamp01(e * 2), transform: `scale(${e}) rotate(${(1 - e) * -90}deg)`, display: 'inline-block' }}>★</span>;
    })}
  </div>
);

// celular desenhado com a página amadora (sem foto de mão)
const HandPhone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const pw = w * 0.66;
  return (
    <div style={{ position: 'absolute', width: pw, height: pw * 2.05, borderRadius: pw * 0.14, background: 'linear-gradient(145deg,#2a2e38,#0d0f14 40%)', padding: pw * 0.035, boxSizing: 'border-box', boxShadow: '0 50px 90px rgba(0,0,0,0.7), 0 0 0 2px rgba(255,255,255,0.1), inset 0 0 0 2px rgba(255,255,255,0.06)', ...style }}>
      <div style={{ width: '100%', height: '100%', borderRadius: pw * 0.11, overflow: 'hidden', position: 'relative', background: '#fff' }}>
        {children}
        <div style={{ position: 'absolute', top: pw * 0.03, left: '50%', width: pw * 0.3, height: pw * 0.085, marginLeft: -pw * 0.15, borderRadius: 99, background: '#0d0f14' }} />
      </div>
    </div>
  );
};

// objetos vetoriais (nítidos em qualquer tamanho)
const Sacola: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => (
  <svg viewBox="0 0 200 230" width={w} style={{ position: 'absolute', overflow: 'visible', filter: SHADOW, ...style }}>
    <path d="M62 70 C62 20, 138 20, 138 70" fill="none" stroke={BRAND.cyan} strokeWidth={12} strokeLinecap="round" />
    <path d="M28 62 H172 L186 222 H14 Z" fill="#F4FBFF" />
    <path d="M28 62 H172 L176 100 H24 Z" fill="#DCE7EE" />
    <circle cx={62} cy={78} r={7} fill="#141821" /><circle cx={138} cy={78} r={7} fill="#141821" />
    <text x={100} y={168} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} fill="#141821">LOJA</text>
  </svg>
);

const Lupa: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => (
  <svg viewBox="0 0 220 220" width={w} style={{ position: 'absolute', overflow: 'visible', filter: SHADOW, ...style }}>
    <defs><radialGradient id="lg" cx="35%" cy="30%"><stop offset="0" stopColor="#ffffff" stopOpacity={0.55} /><stop offset="1" stopColor="#00F0FF" stopOpacity={0.12} /></radialGradient></defs>
    <rect x={128} y={132} width={30} height={92} rx={14} transform="rotate(-45 143 178)" fill="#141821" stroke="#2a3040" strokeWidth={4} />
    <circle cx={88} cy={88} r={70} fill="url(#lg)" stroke={BRAND.cyan} strokeWidth={16} />
    <path d="M50 70 A44 44 0 0 1 82 42" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
  </svg>
);

// celular desenhado (cartões dos sites)
const Phone: React.FC<{ w: number; src: string; scroll?: number; style?: React.CSSProperties; glow?: boolean }> = ({ w, src, scroll = 0, style, glow }) => (
  <div style={{ position: 'absolute', width: w, height: w * 2.05, borderRadius: w * 0.14, background: '#0d0f14', padding: w * 0.035, boxSizing: 'border-box', boxShadow: `0 40px 70px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.08)${glow ? ', 0 0 60px rgba(0,240,255,0.35)' : ''}`, ...style }}>
    <div style={{ width: '100%', height: '100%', borderRadius: w * 0.11, overflow: 'hidden', position: 'relative', background: '#111' }}>
      <Img src={staticFile(src)} style={{ width: '100%', position: 'absolute', top: -scroll }} />
    </div>
  </div>
);

// pessoa mostrando o celular com um site real na tela
const PhonePerson: React.FC<{ f: number; at: number; x: number; y: number; w: number }> = ({ f, at, x, y, w }) => {
  const e = pop(f, at);
  const k = w / 1245;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - e) * 500 + Math.sin(f / 14) * 3, width: w, height: 2000 * k, opacity: clamp01(e * 2), transform: `scale(${0.6 + 0.4 * e})`, filter: SHADOW, WebkitMaskImage: 'linear-gradient(180deg, #000 58%, transparent 72%)' }}>
      <div style={{ position: 'absolute', left: 50 * k, top: 628 * k, width: 194 * k, height: 404 * k, borderRadius: 30 * k, overflow: 'hidden', background: '#111' }}>
        <Img src={staticFile('stories/lizano-mobile.webp')} style={{ width: '100%', position: 'absolute', top: -Math.max(0, f - at) * 1.2 }} />
      </div>
      <Img src={staticFile('vox/cliente-final.png')} style={{ position: 'absolute', inset: 0, width: '100%' }} />
    </div>
  );
};

const SITES = ['stories/lizano-mobile.webp', 'stories/papeldeparederj-mobile.webp', 'stories/dralaryssavargas-mobile.webp'];

const Amadora: React.FC<{ f?: number; boom?: number }> = ({ boom = 0 }) => {
  const fly = (i: number) => ({ transform: `translate(${(i % 2 ? 1 : -1) * boom * (160 + i * 40)}px, ${boom * (i - 2) * 90}px) rotate(${boom * (i % 2 ? 24 : -20)}deg)`, opacity: 1 - boom * 0.2 });
  return (
    <div style={{ width: '100%', height: '100%', background: '#e9e6df', fontFamily: 'Times New Roman, serif', color: '#333', padding: '90px 22px 0', boxSizing: 'border-box' }}>
      <div style={{ fontSize: 30, fontWeight: 700, textAlign: 'center', ...fly(0) }}>minha loja oficial!!!</div>
      <div style={{ marginTop: 16, height: 200, background: 'repeating-linear-gradient(45deg,#cfcac0 0 14px,#d9d5cc 14px 28px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: '#9a958c', ...fly(1) }}>🖼️</div>
      <div style={{ marginTop: 14, fontSize: 20, lineHeight: 1.3, ...fly(2) }}>Pagina em construção... chama no zap pra saber horarios</div>
      <div style={{ marginTop: 16, border: '2px dashed #999', padding: 12, fontSize: 18, textAlign: 'center', color: '#888', ...fly(3) }}>imagem não encontrada</div>
      <div style={{ marginTop: 14, fontSize: 20, color: '#00e', textDecoration: 'underline', ...fly(4) }}>clique aqui</div>
    </div>
  );
};

const MapCard: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', width: 920, height: 640, borderRadius: 40, overflow: 'hidden', background: '#121520', boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)', ...style }}>
    <svg width="920" height="640" style={{ position: 'absolute', inset: 0 }}>
      {[...Array(9)].map((_, i) => <line key={`h${i}`} x1={0} y1={30 + i * 74} x2={920} y2={50 + i * 72} stroke="#1E2333" strokeWidth={i % 3 === 0 ? 14 : 6} />)}
      {[...Array(9)].map((_, i) => <line key={`v${i}`} x1={50 + i * 115} y1={0} x2={20 + i * 120} y2={640} stroke="#1E2333" strokeWidth={i % 3 === 1 ? 14 : 6} />)}
      <path d="M0 480 C 250 430, 430 560, 920 390" stroke="#1B2A3A" strokeWidth={34} fill="none" />
    </svg>
    {children}
  </div>
);

const Pin: React.FC<{ f: number; at: number; x: number; y: number; on?: boolean; size?: number }> = ({ f, at, x, y, on, size = 90 }) => {
  const e = pop(f, at);
  const ring = clamp01((f - at - 6) / 24);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - e) * -260, opacity: clamp01(e * 2) }}>
      {on ? <div style={{ position: 'absolute', left: size / 2 - 90 * ring, top: size * 1.1 - 40 * ring, width: 180 * ring, height: 80 * ring, borderRadius: '50%', border: `3px solid rgba(0,240,255,${1 - ring})` }} /> : null}
      <div style={{ width: size, height: size, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: on ? BRAND.cyan : '#3A4152', boxShadow: on ? '0 0 40px rgba(0,240,255,0.8)' : undefined }} />
    </div>
  );
};

const Notif: React.FC<{ f: number; at: number; x: number; y: number; text: string; w?: number }> = ({ f, at, x, y, text, w = 640 }) => {
  const e = brake(f, at, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - e) * -120, width: w, opacity: clamp01(e * 2), transform: `scale(${0.85 + 0.15 * e})`, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 28px', borderRadius: 30, background: 'rgba(244,251,255,0.97)', boxShadow: '0 24px 50px rgba(0,0,0,0.55)', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' }}>
      <div style={{ width: 24, height: 24, borderRadius: 12, background: LIME, boxShadow: `0 0 18px ${LIME}`, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 30, fontWeight: 800, color: '#141821' }}>Nova mensagem</div>
        <div style={{ fontSize: 26, color: '#5d6577', marginTop: 2 }}>{text}</div>
      </div>
    </div>
  );
};

// ───────── os 16 momentos
type Ctx = { f: number; t: number };
type Beat = { from: number; to: number; dir: 'left' | 'up' | 'zoom' | 'right' | 'flash'; el: (c: Ctx) => React.ReactNode };

const BEATS: Beat[] = [
  { from: 0, to: 1.5, dir: 'zoom', el: ({ f, t }) => (
    <>
      <Big text="BOM" f={f} at={S(0.73)} size={420} top={330} />
      <Prop src="vox/dono-loja.png" f={f} at={0} x={200} y={600} w={720} from={[0, 400]} bob={4} rot={0} style={{ WebkitMaskImage: 'linear-gradient(180deg, #000 78%, transparent 96%)' }} />
      <div style={{ position: 'absolute', left: 40 - (1 - pop(f, 8)) * 300, top: 1120, transform: `rotate(${-14 + (1 - pop(f, 8)) * 25}deg) scale(${0.6 + 0.4 * pop(f, 8)})`, opacity: clamp01(pop(f, 8) * 2) }}><Sacola w={260} /></div>
      <Stars f={f} at={S(0.73)} x={600} y={1180} size={90} />
      <Small t={t} words={[['Seu', 0], ['negócio', 0.23], ['é', 0.65]]} />
    </>
  ) },
  { from: 1.5, to: 3.0, dir: 'left', el: ({ f, t }) => (
    <>
      <Big text="CELULAR" f={f} at={S(2.07 - 1.5)} size={235} top={340} />
      <HandPhone w={620} style={{ left: 335, top: 600 + (1 - brake(f, 0, 14)) * 500, transform: `rotate(${-6 + (1 - brake(f, 0, 14)) * 25}deg)` }}><Amadora /></HandPhone>
      <Chip f={f} at={10} x={40} y={860} rot={-6}>⏳ carregando...</Chip>
      <Chip f={f} at={16} x={70} y={1150} rot={4} dark>⚠ página em construção</Chip>
      <Small t={t} words={[['Mas', 1.54], ['no', 1.9]]} />
    </>
  ) },
  { from: 3.0, to: 5.1, dir: 'zoom', el: ({ f, t }) => {
    const hit = S(3.63 - 3.0);
    const sh = shake(f, hit, 30, 12);
    const boom = easeOutCubic(prog(f, hit, hit + 16));
    return (
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <HandPhone w={760} style={{ left: 289, top: 540, transform: `rotate(-4deg) scale(${1 + boom * 0.04})` }}><Amadora boom={boom} /></HandPhone>
        {/* rachadura */}
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: boom }}>
          <path d="M520 900 L470 980 L560 1050 L500 1150 M520 900 L610 960 L590 1040 M520 900 L430 880 L380 950" stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
        </svg>
        <Big text="AMADOR" f={f} at={hit} size={250} top={330} stamp color={BRAND.white} />
        <Chip f={f} at={hit + 4} x={30} y={1120} rot={-10}>imagem não encontrada</Chip>
        <Chip f={f} at={hit + 7} x={660} y={1260} rot={8}>clique aqui</Chip>
        <Small t={t} words={[['ele', 3.04], ['parece', 3.27]]} />
      </div>
    );
  } },
  { from: 5.1, to: 6.85, dir: 'up', el: ({ f, t }) => {
    const q = 'loja perto de mim';
    const n = Math.floor(clamp01((f - 6) / 20) * q.length);
    const e = brake(f, 2, 12);
    return (
      <>
        <Big text="GOOGLE" f={f} at={S(6.14 - 5.1)} size={285} top={350} />
        <Prop src="vox/cliente-busca.png" f={f} at={0} x={-60} y={830} w={900} from={[-500, 0]} bob={3} style={{ WebkitMaskImage: 'linear-gradient(180deg, #000 70%, transparent 92%), linear-gradient(90deg, transparent 0%, #000 12%)', WebkitMaskComposite: 'source-in' }} />
        <div style={{ position: 'absolute', left: 90, top: 680, width: 900, height: 104, borderRadius: 52, background: '#F4FBFF', display: 'flex', alignItems: 'center', padding: '0 36px', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', opacity: e, transform: `translateY(${(1 - e) * -120}px)`, fontFamily: 'Inter, sans-serif', fontSize: 42, color: '#1b1f2a' }}>
          <span style={{ fontSize: 38, marginRight: 22, color: '#6b7385' }}>⌕</span>{q.slice(0, n)}
          <span style={{ width: 3, height: 44, background: '#1b1f2a', marginLeft: 4, opacity: f % 16 < 8 ? 1 : 0 }} />
        </div>
        <div style={{ position: 'absolute', left: 640 + (1 - pop(f, 10)) * 400, top: 860 + (1 - pop(f, 10)) * -100, transform: `rotate(${-12 + (1 - pop(f, 10)) * 25 + Math.sin(f / 9) * 6}deg) scale(${0.6 + 0.4 * pop(f, 10)})`, opacity: clamp01(pop(f, 10) * 2) }}><Lupa w={360} /></div>
        <Small t={t} words={[['O', 5.19], ['cliente', 5.33], ['pesquisa', 5.57], ['no', 6.03]]} />
      </>
    );
  } },
  { from: 6.85, to: 8.55, dir: 'left', el: ({ f, t }) => {
    const card = (i: number, title: string, sub: string) => {
      const e = brake(f, 3 + i * 3, 12);
      return (
        <div key={i} style={{ position: 'absolute', left: 90, top: 720 + i * 190, width: 900, height: 160, borderRadius: 28, background: '#F4FBFF', padding: '26px 34px', boxSizing: 'border-box', boxShadow: '0 20px 40px rgba(0,0,0,0.45)', opacity: e, transform: `translateY(${(1 - e) * 400}px)`, fontFamily: 'Inter, sans-serif' }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: '#141821' }}>{title}</div>
          <div style={{ fontSize: 26, color: '#5d6577', marginTop: 8 }}>{sub}</div>
        </div>
      );
    };
    const g = brake(f, 14, 12);
    return (
      <>
        <Big text="EMPRESA" f={f} at={S(7.65 - 6.85)} size={210} top={350} />
        {card(0, 'Concorrente A', '★★★★★ · Site · WhatsApp')}
        {card(1, 'Concorrente B', '★★★★★ · Site · Rota')}
        <div style={{ position: 'absolute', left: 90, top: 1100, width: 900, height: 160, borderRadius: 28, border: '4px dashed rgba(244,251,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 4, color: 'rgba(244,251,255,0.6)', opacity: g, transform: `scale(${0.8 + 0.2 * g})` }}>SUA EMPRESA · NÃO APARECE</div>
        <div style={{ position: 'absolute', left: 820, top: 1020, fontFamily: BRAND.font, fontWeight: 900, fontSize: 260, color: BRAND.white, opacity: pop(f, 20), transform: `rotate(${12 + Math.sin(f / 8) * 6}deg) scale(${pop(f, 20)})`, textShadow: '0 20px 40px rgba(0,0,0,0.6)' }}>?</div>
        <Small t={t} words={[['não', 6.88], ['acha', 7.12], ['a', 7.42], ['sua', 7.5]]} />
      </>
    );
  } },
  { from: 8.55, to: 10.15, dir: 'right', el: ({ f, t }) => (
    <>
      <Big text="CONCORRENTE" f={f} at={S(8.97 - 8.55)} size={162} top={360} />
      <MapCard style={{ left: 80, top: 600, transform: `scale(${0.9 + 0.1 * brake(f, 0, 14)})` }}>
        <Pin f={f} at={4} x={140} y={360} size={70} />
        <div style={{ position: 'absolute', left: 90, top: 460, fontFamily: MONO, fontSize: 22, color: '#8A93A6', opacity: pop(f, 8) }}>SUA EMPRESA</div>
      </MapCard>
      <div style={{ position: 'absolute', left: 500, top: 650, opacity: pop(f, 10), transform: `rotate(4deg) scale(${pop(f, 10)})`, width: 470, padding: '26px 30px', borderRadius: 26, background: '#F4FBFF', boxShadow: '0 24px 48px rgba(0,0,0,0.6), 0 0 0 4px rgba(0,240,255,0.8)', fontFamily: 'Inter, sans-serif', color: '#141821' }}>
        <div style={{ fontSize: 40, fontWeight: 900 }}>Concorrente</div>
        <div style={{ marginTop: 8, fontSize: 30, color: '#00a8b5', fontWeight: 700 }}>★★★★★ · Aberto</div>
        <div style={{ marginTop: 14, display: 'flex', gap: 12 }}>{['Site', 'Rota', 'Ligar'].map((b) => <span key={b} style={{ padding: '8px 18px', borderRadius: 99, background: '#141821', color: '#fff', fontSize: 24, fontWeight: 700 }}>{b}</span>)}</div>
      </div>
      <Pin f={f} at={14} x={700} y={960} on size={100} />
      <Prop src="vox/rival.png" f={f} at={6} x={-10} y={880} w={470} from={[-400, 0]} bob={3} style={{ WebkitMaskImage: 'linear-gradient(180deg, #000 80%, transparent 97%)' }} />
      <Small t={t} words={[['acha', 8.64], ['o', 8.9]]} />
    </>
  ) },
  { from: 10.15, to: 12.6, dir: 'zoom', el: ({ f, t }) => {
    const hit = S(10.56 - 10.15);
    const sh = shake(f, hit + 4, 26, 12);
    const e = brake(f, hit, 9);
    const bag = brake(f, S(11.1 - 10.15), 18);
    return (
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <Big text="FECHA" f={f} at={hit} size={360} top={330} />
        <div style={{ position: 'absolute', left: 50, top: 760, width: 980, padding: '30px 40px', background: '#F1EEE6', borderRadius: 8, transform: `rotate(${-3 + (1 - e) * 10}deg) scale(${2.2 - 1.2 * e})`, opacity: clamp01(e * 3), boxShadow: '0 40px 80px rgba(0,0,0,0.6)', fontFamily: 'Georgia, serif', color: '#1b1d24' }}>
          <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: '#6b6a66', borderBottom: '3px solid #1b1d24', paddingBottom: 12 }}>EDIÇÃO DE HOJE · NEGÓCIOS</div>
          <div style={{ marginTop: 16, fontSize: 70, fontWeight: 700, lineHeight: 1.02 }}>Cliente não acha a empresa e fecha com o concorrente</div>
        </div>
        <Sacola w={200} style={{ left: -300 + bag * 1100, top: 1120 - Math.sin(bag * Math.PI) * 260, transform: `rotate(${bag * 30 - 15}deg)`, opacity: bag > 0.98 ? 0 : 1 }} />
        <Small t={t} words={[['E', 10.25]]} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1260, textAlign: 'center', fontFamily: BRAND.font, fontWeight: 900, fontSize: 110, letterSpacing: -3, color: BRAND.white, opacity: clamp01((t - 11.05) / 0.12), transform: `scale(${1.3 - 0.3 * clamp01((t - 11.05) / 0.12)})` }}>com ele.</div>
      </div>
    );
  } },
  { from: 12.6, to: 15.05, dir: 'flash', el: ({ f, t }) => {
    const at = S(13.79 - 12.6);
    const fan = brake(f, at + 2, 16);
    return (
      <>
        <Big text="SITE" f={f} at={at} size={440} top={330} />
        {SITES.map((s, i) => (
          <Phone key={s} w={300} src={s} scroll={Math.max(0, f - at) * 3} glow={i === 1} style={{ left: 390 + (i - 1) * 290 * fan, top: 720 + Math.abs(i - 1) * 50 * fan, transform: `rotate(${(i - 1) * 13 * fan}deg) scale(${0.7 + 0.3 * pop(f, at + i * 2)})`, zIndex: i === 1 ? 2 : 1, opacity: clamp01(pop(f, at + i * 2) * 2) }} />
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1410, textAlign: 'center', fontFamily: BRAND.font, fontWeight: 900, fontSize: 96, letterSpacing: -3, color: BRAND.white, opacity: clamp01((t - 14.2) / 0.15), transform: `translateY(${(1 - clamp01((t - 14.2) / 0.15)) * 30}px)` }}>PRÓPRIO</div>
        <Small t={t} words={[['Agora,', 12.78], ['com', 13.55]]} />
      </>
    );
  } },
  { from: 15.05, to: 16.6, dir: 'left', el: ({ f, t }) => {
    const tap = S(15.6 - 15.05);
    const r = clamp01((f - tap) / 14);
    return (
      <>
        <Big text="TOQUE" f={f} at={S(16.09 - 15.05)} size={330} top={360} />
        <Phone w={420} src={SITES[1]} style={{ left: 330, top: 640, transform: `rotate(-5deg) translateY(${(1 - brake(f, 0, 12)) * 600}px)` }} />
        {/* botão WhatsApp + toque */}
        <div style={{ position: 'absolute', left: 430, top: 1290, width: 240, height: 78, borderRadius: 39, background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, color: '#0B0C11', transform: `rotate(-5deg) scale(${f >= tap && f < tap + 4 ? 0.9 : 1})`, opacity: brake(f, 4, 10) }}>WhatsApp</div>
        <div style={{ position: 'absolute', left: 550 - 140 * r, top: 1330 - 140 * r, width: 280 * r, height: 280 * r, borderRadius: '50%', border: `5px solid rgba(212,255,36,${1 - r})` }} />
        <Chip f={f} at={tap + 8} x={120} y={980} rot={-4}>Oi! Vi seu site 👋</Chip>
        <Small t={t} words={[['WhatsApp', 15.17, true], ['a', 15.87], ['um', 15.94]]} />
      </>
    );
  } },
  { from: 16.6, to: 18.25, dir: 'up', el: ({ f, t }) => (
    <>
      <Big text="GOOGLE" f={f} at={S(17.44 - 16.6)} size={285} top={350} />
      <MapCard style={{ left: 80, top: 680, transform: `scale(${0.92 + 0.08 * brake(f, 0, 14)})` }}>
        <Pin f={f} at={4} x={640} y={150} size={56} />
        <Pin f={f} at={7} x={760} y={420} size={56} />
      </MapCard>
      <Pin f={f} at={12} x={440} y={890} on size={140} />
      <Chip f={f} at={20} x={250} y={1110} dark size={34}><span style={{ color: BRAND.cyan }}>★★★★★</span> SUA EMPRESA</Chip>
      <Small t={t} words={[['e', 16.56], ['presença', 16.7], ['no', 17.32]]} />
    </>
  ) },
  { from: 18.25, to: 19.75, dir: 'right', el: ({ f, t }) => (
    <>
      <Big text="ENCONTRA" f={f} at={S(18.76 - 18.25)} size={200} top={360} />
      <Prop src="vox/cliente-acha.png" f={f} at={0} x={60} y={640} w={980} from={[500, 0]} bob={3} style={{ WebkitMaskImage: 'linear-gradient(180deg, #000 82%, transparent 99%)' }} />
      <Chip f={f} at={12} x={470} y={1180} rot={-3} size={34}>📍 Sua empresa · <span style={{ color: '#00a8b5' }}>★★★★★</span></Chip>
      <Small t={t} words={[['o', 18.33], ['cliente', 18.45]]} />
    </>
  ) },
  { from: 19.75, to: 21.3, dir: 'zoom', el: ({ f, t }) => (
    <>
      <Big text="CONFIA" f={f} at={S(19.84 - 19.75)} size={290} top={350} />
      <Stars f={f} at={8} x={90} y={760} size={170} gap={4} />
      <div style={{ position: 'absolute', left: 90, top: 990, fontFamily: BRAND.font, fontWeight: 900, fontSize: 150, color: BRAND.white, letterSpacing: -4, opacity: brake(f, 22, 10), transform: `translateY(${(1 - brake(f, 22, 10)) * 60}px)` }}>5,0</div>
      <div style={{ position: 'absolute', left: 400, top: 1050, fontFamily: MONO, fontSize: 34, letterSpacing: 5, color: BRAND.white, opacity: brake(f, 26, 10), lineHeight: 1.4 }}>100% NO<br />GOOGLE</div>
    </>
  ) },
  { from: 21.3, to: 23.05, dir: 'left', el: ({ f, t }) => {
    const v = f > 8 && f < 40 ? Math.sin(f * 2.2) * 4 : 0;
    return (
      <>
        <Big text="CHAMA" f={f} at={S(21.52 - 21.3)} size={340} top={350} />
        <Phone w={400} src={SITES[0]} style={{ left: 340, top: 700, transform: `rotate(${v}deg) translateY(${(1 - brake(f, 0, 12)) * 600}px)` }} />
        <Notif f={f} at={10} x={220} y={820} text="WhatsApp · Quero um orçamento!" />
        <Notif f={f} at={18} x={240} y={990} text="WhatsApp · Vi seu site, tem horário?" />
        <Notif f={f} at={26} x={200} y={1160} text="WhatsApp · Como faço pra comprar?" />
        <Small t={t} words={[['e', 21.36], ['te', 21.36]]} />
      </>
    );
  } },
  { from: 23.05, to: 24.9, dir: 'up', el: ({ f, t }) => {
    const at = S(23.74 - 23.05);
    const word = 'SITE';
    const n = Math.floor(clamp01((f - at - 2) / 12) * word.length);
    return (
      <>
        {[0, 1, 2, 3, 4].map((i) => {
          const e = brake(f, at + i * 2, 10);
          return (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 330 + i * 190, textAlign: 'center', fontFamily: BRAND.font, fontWeight: 900, fontSize: 250, lineHeight: 0.9, letterSpacing: -10, color: i === 0 ? BRAND.cyan : 'transparent', WebkitTextStroke: i === 0 ? undefined : `3px rgba(0,240,255,${0.7 - i * 0.12})`, textShadow: i === 0 ? GLOW : undefined, opacity: clamp01(e * 1.5), transform: `translateY(${(1 - e) * 200}px)` }}>SITE</div>
          );
        })}
        <div style={{ position: 'absolute', left: 90, top: 1330, width: 900, height: 110, borderRadius: 55, background: 'rgba(20,24,33,0.96)', border: '2px solid rgba(0,240,255,0.6)', display: 'flex', alignItems: 'center', padding: '0 36px', gap: 22, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,240,255,0.25)', opacity: brake(f, 4, 10), transform: `translateY(${(1 - brake(f, 4, 10)) * 100}px)`, fontFamily: 'Inter, sans-serif' }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: 'linear-gradient(135deg,#2a3242,#1a1f2b)' }} />
          <div style={{ fontSize: 46, fontWeight: 800, color: BRAND.white, letterSpacing: 2 }}>{word.slice(0, n)}<span style={{ display: 'inline-block', width: 3, height: 44, background: BRAND.cyan, marginLeft: 4, opacity: f % 16 < 8 ? 1 : 0 }} /></div>
          <div style={{ marginLeft: 'auto', fontSize: 32, fontWeight: 700, color: BRAND.cyan }}>Publicar</div>
        </div>
        <Small t={t} words={[['Comenta', 23.18]]} />
      </>
    );
  } },
  { from: 24.9, to: 27.35, dir: 'right', el: ({ f, t }) => {
    const idx = Math.floor(Math.max(0, f - 6) / 14) % 3;
    const k = (Math.max(0, f - 6) % 14) / 14;
    return (
      <>
        <Big text="O SEU" f={f} at={S(26.45 - 24.9)} size={300} top={460} />
        <Phone w={440} src={SITES[idx]} scroll={k * 120} glow style={{ left: 320, top: 760, transform: `rotate(4deg) translateY(${(1 - brake(f, 0, 12)) * 600}px)` }} />
        <Chip f={f} at={10} x={60} y={900} rot={-6} dark>✓ com a sua cara</Chip>
        <Chip f={f} at={16} x={720} y={1120} rot={5} dark>✓ no celular</Chip>
        <Small t={t} words={[['que', 24.96], ['eu', 25.08], ['te', 25.17], ['mostro', 25.33], ['como', 25.84], ['ficaria', 26.06]]} />
      </>
    );
  } },
  { from: 27.35, to: 30.0, dir: 'zoom', el: ({ f, t }) => {
    const at = S(28.25 - 27.35);
    const roll = brake(f, at - 10, 22); // rola de 0 a 7
    const digitY = -roll * 9 * 560;
    return (
      <>
        <div style={{ position: 'absolute', left: 60, top: 330, height: 560, overflow: 'hidden', width: 420 }}>
          <div style={{ transform: `translateY(${digitY}px)`, filter: roll < 0.97 ? `blur(${(1 - roll) * 18}px)` : undefined }}>
            {['4', '0', '6', '2', '5', '8', '1', '3', '9', '7'].map((d, i) => (
              <div key={i} style={{ height: 560, fontFamily: BRAND.font, fontWeight: 900, fontSize: 640, lineHeight: '560px', color: BRAND.cyan, textShadow: GLOW, letterSpacing: -20 }}>{d}</div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 470, top: 420, fontFamily: BRAND.font, fontWeight: 900, fontSize: 120, lineHeight: 0.95, letterSpacing: -4, color: BRAND.white, opacity: brake(f, at + 4, 10), transform: `translateX(${(1 - brake(f, at + 4, 10)) * 200}px)` }}>DIAS<br /><span style={{ fontSize: 76, letterSpacing: -2 }}>DE GARANTIA</span></div>
        <PhonePerson f={f} at={4} x={420} y={720} w={640} />
        
        <Small t={t} words={[['Com', 27.41], ['garantia', 27.62], ['de', 28.04]]} />
      </>
    );
  } },
];

// ───────── fundo e transições
const Dots: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: BRAND.bg }}>
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.075) 1.4px, transparent 1.6px)', backgroundSize: '34px 34px', backgroundPosition: `${-f * 0.6}px ${-f * 0.9}px` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 50% 42%, rgba(0,240,255,0.08), transparent 70%)' }} />
  </AbsoluteFill>
);

const IN = 7; // quadros de entrada
const OUT = 6; // quadros de saída

const BeatLayer: React.FC<{ b: Beat; i: number; f: number }> = ({ b, i, f }) => {
  const a = S(b.from);
  const z = S(b.to);
  const last = i === BEATS.length - 1;
  if (f < a - 1 || (!last && f > z + OUT)) return null;
  const lf = f - a;
  const inE = i === 0 ? 1 : easeOutCubic(clamp01((f - a + 1) / IN));
  const outE = last ? 0 : easeInCubic(clamp01((f - z) / OUT));
  const dir = b.dir;
  const next = BEATS[i + 1]?.dir ?? 'zoom';
  // entrada
  let tx = 0, ty = 0, sc = 1, blurX = 0, blurY = 0, blur = 0;
  const ri = 1 - inE;
  if (dir === 'left') { tx = ri * 1100; blurX = ri * 60; }
  if (dir === 'right') { tx = -ri * 1100; blurX = ri * 60; }
  if (dir === 'up') { ty = ri * 1500; blurY = ri * 60; }
  if (dir === 'zoom' || dir === 'flash') { sc = 0.55 + 0.45 * inE; blur = ri * 14; }
  // saída (no sentido de quem entra)
  if (outE > 0) {
    if (next === 'left') { tx -= outE * 1100; blurX += outE * 60; }
    if (next === 'right') { tx += outE * 1100; blurX += outE * 60; }
    if (next === 'up') { ty -= outE * 1500; blurY += outE * 60; }
    if (next === 'zoom' || next === 'flash') { sc *= 1 + outE * 1.4; blur += outE * 16; }
  }
  // câmera empurra devagar dentro do momento
  const push = 1 + 0.06 * clamp01(lf / (z - a));
  const fid = `mb${i}`;
  const useDir = blurX > 0.5 || blurY > 0.5;
  return (
    <AbsoluteFill style={{ opacity: Math.min(clamp01(inE * 3), 1 - outE * 0.6), transform: `translate(${tx}px, ${ty}px) scale(${sc * push})`, filter: [useDir ? `url(#${fid})` : '', blur > 0.3 ? `blur(${blur}px)` : ''].join(' ') || undefined }}>
      {useDir ? (
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <filter id={fid} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blurX} ${blurY}`} /></filter>
        </svg>
      ) : null}
      {b.el({ f: lf, t: f / FPS })}
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {new Array(400).fill(0).map((_, i) => (
      <div key={i} style={{ position: 'absolute', left: random(`gx${i}${f % 3}`) * 1080, top: random(`gy${i}${f % 3}`) * 1920, width: 2, height: 2, background: '#fff', opacity: 0.025 + random(`go${i}`) * 0.03 }} />
    ))}
  </AbsoluteFill>
);

export const VoxSiteV2: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const f = useCurrentFrame();
  // clarão ciano na virada
  const flashAt = S(12.6);
  const fl = f >= flashAt - 2 && f < flashAt + 8 ? 1 - Math.abs(f - flashAt) / 8 : 0;
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white, overflow: 'hidden' }}>
      <Dots f={f} />
      {BEATS.map((b, i) => <BeatLayer key={i} b={b} i={i} f={f} />)}
      <AbsoluteFill style={{ background: BRAND.cyan, opacity: fl * 0.55, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 45%, transparent 60%, rgba(0,0,0,0.45))', pointerEvents: 'none' }} />
      <Grain f={f} />
      {/* fade curto para o fundo e entra o encerramento oficial */}
      <AbsoluteFill style={{ background: BRAND.bg, opacity: clamp01((f - (MAIN_V2 - 6)) / 6) }} />
      <Sequence from={MAIN_V2} durationInFrames={OUTRO_V2}>
        <OffthreadVideo src={staticFile('vox/encerramento.mp4')} muted={!withAudio} volume={0.85} />
      </Sequence>
      {withAudio ? (
        <>
          <Audio src={staticFile('vox/narracao.mp3')} />
          <Audio src={staticFile('vox/sfx.wav')} volume={0.55} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const BEAT_TIMES = BEATS.map((b) => ({ from: b.from, dir: b.dir }));
