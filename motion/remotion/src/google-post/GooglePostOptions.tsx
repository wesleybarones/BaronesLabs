// Opções alternativas de imagem para o post do Google (1200x900).
import React from 'react';
import { AbsoluteFill, Img, random, staticFile } from 'remotion';
import { BRAND } from '../brand';

const MONO = "'JetBrains Mono', monospace";
const W = 1200;
const H = 900;

const Base: React.FC<{ children: React.ReactNode; halo?: string }> = ({ children, halo = '50% 55%' }) => (
  <AbsoluteFill style={{ background: '#08090D', fontFamily: BRAND.font, color: BRAND.white, overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at ${halo}, rgba(0,240,255,0.15), transparent 70%)` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 40% 40% at 90% 100%, rgba(255,0,170,0.06), transparent 70%)' }} />
    {children}
    <AbsoluteFill>
      {new Array(500).fill(0).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: random(`x${i}`) * W, top: random(`y${i}`) * H, width: 2, height: 2, background: '#fff', opacity: 0.03 + random(`o${i}`) * 0.04 }} />
      ))}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.5))' }} />
  </AbsoluteFill>
);

const Brand: React.FC<{ top?: number; left?: number; center?: boolean }> = ({ top = 64, left = 80, center }) => (
  <div style={{ position: 'absolute', top, left: center ? 0 : left, right: center ? 0 : undefined, display: 'flex', justifyContent: center ? 'center' : 'flex-start', alignItems: 'center', gap: 16 }}>
    <Img src={staticFile('logo-neon.png')} style={{ width: 56 }} />
    <span style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 7 }}>BARONESLABS</span>
  </div>
);

const Phone: React.FC<{ src: string; x: number; y: number; w?: number; rot?: number; label?: string }> = ({ src, x, y, w = 230, rot = 0, label }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)` }}>
    <div
      style={{
        width: w, height: w * 2.05, borderRadius: w * 0.15, overflow: 'hidden', background: '#000', border: '6px solid #151821',
        boxShadow: '0 0 0 2px rgba(0,240,255,0.55), 0 0 50px rgba(0,240,255,0.22), 0 30px 60px rgba(0,0,0,0.7)',
      }}
    >
      <Img src={staticFile(`stories/${src}`)} style={{ width: '100%' }} />
    </div>
    {label ? (
      <div style={{ marginTop: 18, textAlign: 'center', fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: BRAND.muted }}>{label}</div>
    ) : null}
  </div>
);

// B · Vitrine: os três projetos lado a lado
export const GooglePostTrio: React.FC = () => (
  <Base halo="50% 70%">
    <Brand center top={56} />
    <div style={{ position: 'absolute', top: 132, left: 0, right: 0, textAlign: 'center' }}>
      <span style={{ fontSize: 54, fontWeight: 250 }}>Sites reais, de </span>
      <span style={{ fontSize: 54, fontWeight: 900 }}>
        negócios reais<span style={{ color: BRAND.cyan }}>.</span>
      </span>
    </div>
    <Phone src="lizano-mobile.webp" x={190} y={300} w={230} rot={-4} label="SEMIJOIAS" />
    <Phone src="dralaryssavargas-mobile.webp" x={485} y={260} w={230} label="HARMONIZAÇÃO FACIAL" />
    <Phone src="papeldeparederj-mobile.webp" x={780} y={300} w={230} rot={4} label="PAPEL DE PAREDE" />
  </Base>
);

// C · Prova social: avaliação real em destaque
export const GooglePostReview: React.FC = () => (
  <Base halo="30% 50%">
    <Brand />
    <div style={{ position: 'absolute', top: 210, left: 80, width: 620 }}>
      <div style={{ color: '#FFC94D', fontSize: 40, letterSpacing: 6 }}>★★★★★</div>
      <div style={{ marginTop: 26, fontSize: 50, fontWeight: 300, lineHeight: 1.18 }}>
        <span style={{ color: BRAND.cyan, fontWeight: 800 }}>“</span>Precisava muito de um site com a minha cara e a <b style={{ fontWeight: 850 }}>BaronesLabs me deu isso</b>.
        <span style={{ color: BRAND.cyan, fontWeight: 800 }}>”</span>
      </div>
      <div style={{ marginTop: 30, fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: BRAND.muted }}>IURY · PAPEL DE PAREDE RJ</div>
      <div style={{ marginTop: 56, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '14px 22px', border: '1px solid rgba(0,240,255,0.35)', borderRadius: 14, background: 'rgba(0,240,255,0.05)' }}>
        <span style={{ fontSize: 30, fontWeight: 800 }}>5,0</span>
        <span style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: BRAND.muted }}>NOTA NO GOOGLE</span>
      </div>
    </div>
    <Phone src="papeldeparederj-mobile.webp" x={800} y={150} w={290} rot={3} />
  </Base>
);

// D · Comparação: página de links genérica vs site próprio (exemplo: Lizano). Não é antes/depois real.
export const GooglePostAntesDepois: React.FC = () => {
  const linkBtn = (t: string) => (
    <div style={{ height: 54, borderRadius: 14, border: '2px solid #313948', background: '#171b25', color: '#c9d0dc', fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
  );
  return (
    <Base halo="72% 55%">
      <Brand center top={56} />
      <div style={{ position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', fontSize: 50 }}>
        <span style={{ fontWeight: 250 }}>Link da bio ou </span>
        <span style={{ fontWeight: 900 }}>
          site próprio<span style={{ color: BRAND.cyan }}>?</span>
        </span>
      </div>
      {/* antes */}
      <div style={{ position: 'absolute', left: 200, top: 250, width: 300 }}>
        <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 5, color: BRAND.muted, textAlign: 'center' }}>LINK DA BIO</div>
        <div style={{ marginTop: 16, height: 560, borderRadius: 40, border: '6px solid #1d2230', background: '#0f1219', padding: '60px 28px', display: 'flex', flexDirection: 'column', gap: 18, opacity: 0.8, filter: 'saturate(0.4)' }}>
          <div style={{ alignSelf: 'center', width: 90, height: 90, borderRadius: 45, background: '#232a38' }} />
          <div style={{ alignSelf: 'center', width: 140, height: 14, borderRadius: 7, background: '#232a38', marginBottom: 12 }} />
          {linkBtn('Catálogo')}
          {linkBtn('WhatsApp')}
          {linkBtn('Instagram')}
          {linkBtn('Localização')}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 535, top: 515, fontSize: 40, fontFamily: MONO, letterSpacing: 4, color: BRAND.cyan, textShadow: '0 0 24px rgba(0,240,255,0.7)' }}>VS</div>
      {/* depois */}
      <div style={{ position: 'absolute', left: 660, top: 250, width: 300 }}>
        <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 5, color: BRAND.cyan, textAlign: 'center' }}>SITE PRÓPRIO</div>
        <div
          style={{
            marginTop: 16, height: 560, borderRadius: 40, overflow: 'hidden', border: '6px solid #151821',
            boxShadow: '0 0 0 2px rgba(0,240,255,0.6), 0 0 60px rgba(0,240,255,0.3)',
          }}
        >
          <Img src={staticFile('stories/lizano-mobile.webp')} style={{ width: '100%' }} />
        </div>
      </div>
    </Base>
  );
};
