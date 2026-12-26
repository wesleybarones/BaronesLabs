// Capa do vídeo Vox: legível no grid 3:4 (conteúdo entre y 240 e 1680).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BRAND } from '../brand';

const MONO = "'JetBrains Mono', monospace";

export const VoxCover: React.FC = () => (
  <AbsoluteFill style={{ background: BRAND.bg, fontFamily: BRAND.font, overflow: 'hidden' }}>
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.4px, transparent 1.6px)', backgroundSize: '34px 34px' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 45%, rgba(0,240,255,0.10), transparent 70%)' }} />
    {/* palavra gigante atrás */}
    <div style={{ position: 'absolute', top: 560, left: -40, right: -40, textAlign: 'center', fontWeight: 900, fontSize: 250, letterSpacing: -8, lineHeight: 0.9, color: BRAND.cyan, textShadow: '0 0 30px rgba(0,240,255,0.5), 0 0 100px rgba(0,240,255,0.3)' }}>
      AMADOR
    </div>
    <Img src={staticFile('vox/dona.png')} style={{ position: 'absolute', left: 170, top: 680, width: 740, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.6))' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 62%, rgba(11,12,17,0.85) 74%, #0B0C11 82%)' }} />
    {/* topo */}
    <div style={{ position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center' }}>
      <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 8, color: BRAND.white, opacity: 0.75 }}>POR QUE VOCÊ PERDE CLIENTE</div>
      <div style={{ marginTop: 18, fontWeight: 900, fontSize: 104, lineHeight: 1.0, letterSpacing: -3, color: BRAND.white }}>
        Seu negócio é bom.
      </div>
    </div>
    {/* base */}
    <div style={{ position: 'absolute', top: 1400, left: 60, right: 60, textAlign: 'center' }}>
      <div style={{ fontWeight: 900, fontSize: 96, lineHeight: 1.02, letterSpacing: -3, color: BRAND.white }}>
        Mas no celular, <span style={{ color: BRAND.cyan }}>parece amador.</span>
      </div>
    </div>
    <div style={{ position: 'absolute', top: 1720, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
      <Img src={staticFile('logo-neon.png')} style={{ width: 50 }} />
      <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 7, color: BRAND.white, opacity: 0.85 }}>BARONESLABS</span>
    </div>
  </AbsoluteFill>
);
