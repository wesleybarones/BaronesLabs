// Capa do Reels "link da bio" v7 — mesmo padrão da capa do showreel (reel-showreel/fonte/cover.html).
// Todo o conteúdo fica entre y 300 e 1620: sobrevive ao recorte 3:4 do grid do perfil (y 240–1680).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BRAND } from '../brand';

const big: React.CSSProperties = {
  position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: "'Inter Display'",
  fontWeight: 900, lineHeight: 0.86, letterSpacing: '-0.045em', color: '#fff',
};
const dot = { color: BRAND.cyan };

export const ReelsLinkBioCover: React.FC = () => (
  <AbsoluteFill style={{ background: BRAND.bg, fontFamily: "'Inter'", color: '#fff' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 48%, rgba(0,240,255,.13), transparent 70%)' }} />
    <AbsoluteFill style={{
      backgroundImage: 'linear-gradient(rgba(0,240,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,240,255,.05) 1px,transparent 1px)',
      backgroundSize: '90px 90px', WebkitMaskImage: 'radial-gradient(ellipse 80% 55% at 50% 50%,#000 30%,transparent 80%)',
    }} />

    {/* logo neon NOVO + nome */}
    <div style={{ position: 'absolute', top: 320, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
      <Img src={staticFile('logo-neon.png')} style={{ width: 140 }} />
      <span style={{ fontFamily: "'Inter Display'", fontWeight: 700, fontSize: 44 }}>BaronesLabs</span>
    </div>

    <div style={{ ...big, top: 500, fontSize: 280 }}>LINK</div>
    <div style={{ ...big, top: 740, fontSize: 230 }}>DA BIO<span style={dot}>?</span></div>

    {/* "lista de botões" riscada → "site" */}
    <div style={{ position: 'absolute', top: 1010, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, fontFamily: "'Inter Display'", fontWeight: 800, fontSize: 84, letterSpacing: -2 }}>
      <span style={{ position: 'relative', color: '#9aa1b0' }}>
        botões
        <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 6, background: 'rgba(255,46,136,.9)', transform: 'rotate(-4deg)', boxShadow: '0 0 16px rgba(255,46,136,.6)' }} />
      </span>
      <span style={{ color: BRAND.cyan }}>→</span>
      <span style={{ color: BRAND.cyan, textShadow: '0 0 40px rgba(0,240,255,.55)' }}>site</span>
    </div>

    <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontSize: 50, fontWeight: 600, color: '#E7EAF0', letterSpacing: -1, lineHeight: 1.2 }}>
      Seu cliente te chama<br />já sabendo o que quer
    </div>

    <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center', gap: 16 }}>
      {['NO AR EM 48H', 'GARANTIA 7 DIAS'].map((t, i) => (
        <span key={t} style={{
          fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 700, fontSize: 28, letterSpacing: 3, padding: '12px 20px', borderRadius: 10,
          border: `2px solid ${i === 1 ? 'rgba(255,212,0,.7)' : 'rgba(0,240,255,.5)'}`, color: i === 1 ? '#FFD400' : BRAND.cyan,
        }}>{t}</span>
      ))}
    </div>

    <div style={{
      position: 'absolute', left: '50%', top: 1525, transform: 'translateX(-50%)', fontFamily: "'Inter Display'", fontWeight: 800, fontSize: 40,
      color: '#03191B', background: BRAND.cyan, padding: '18px 34px', borderRadius: 18, whiteSpace: 'nowrap', boxShadow: '0 0 50px rgba(0,240,255,.4)',
    }}>{BRAND.cta}</div>

    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
  </AbsoluteFill>
);
