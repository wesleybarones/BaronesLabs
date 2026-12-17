// Imagem para post do Perfil da Empresa no Google — 1200x900 (4:3).
// O Google corta a miniatura pelo centro: o essencial fica no miolo.
import React from 'react';
import { AbsoluteFill, Img, random, staticFile } from 'remotion';
import { BRAND } from '../brand';

const MONO = "'JetBrains Mono', monospace";

export const GooglePost: React.FC = () => (
  <AbsoluteFill style={{ background: '#08090D', fontFamily: BRAND.font, color: BRAND.white, overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 55% 60% at 72% 50%, rgba(0,240,255,0.16), transparent 70%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 40% 40% at 10% 100%, rgba(255,0,170,0.06), transparent 70%)' }} />

    {/* marca */}
    <div style={{ position: 'absolute', top: 70, left: 80, display: 'flex', alignItems: 'center', gap: 18 }}>
      <Img src={staticFile('logo-neon.png')} style={{ width: 64 }} />
      <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 7 }}>BARONESLABS</span>
    </div>

    {/* texto */}
    <div style={{ position: 'absolute', top: 250, left: 80, width: 470 }}>
      <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: BRAND.cyan }}>// CRIAÇÃO DE SITES</div>
      <div style={{ marginTop: 22, fontSize: 64, fontWeight: 250, lineHeight: 1.02 }}>Seu negócio</div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.02, letterSpacing: -1 }}>
        merece um site<span style={{ color: BRAND.cyan }}>.</span>
      </div>
      <div style={{ marginTop: 28, fontSize: 25, color: BRAND.muted, lineHeight: 1.4 }}>
        Niterói, São Gonçalo e todo o Brasil.
        <br />
        No ar em até 48 hrs.
      </div>
      <div style={{ marginTop: 40, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '14px 22px', border: '1px solid rgba(0,240,255,0.35)', borderRadius: 14, background: 'rgba(0,240,255,0.05)' }}>
        <span style={{ fontSize: 30, fontWeight: 800 }}>5,0</span>
        <span style={{ color: '#FFC94D', fontSize: 24, letterSpacing: 2 }}>★★★★★</span>
        <span style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: BRAND.muted }}>NO GOOGLE</span>
      </div>
    </div>

    {/* janela do navegador com um projeto real */}
    <div
      style={{
        position: 'absolute', left: 610, top: 170, width: 700, height: 560, borderRadius: 22, overflow: 'hidden', background: '#11131A',
        boxShadow: '0 0 0 2px rgba(0,240,255,0.5), 0 0 70px rgba(0,240,255,0.22), 0 40px 80px rgba(0,0,0,0.6)',
        transform: 'perspective(1800px) rotateY(-10deg)', transformOrigin: 'left center',
      }}
    >
      <div style={{ height: 44, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', background: '#151821', borderBottom: '1px solid #232838' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: '#3a4152' }} />
        ))}
        <div style={{ marginLeft: 14, height: 26, flex: 1, borderRadius: 13, background: '#0D0F15', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: MONO, fontSize: 15, color: '#B9C2D3' }}>
          <span style={{ color: BRAND.cyan, marginRight: 8 }}>●</span>papeldeparederj.com.br
        </div>
      </div>
      <Img src={staticFile('stories/papel_full.png')} style={{ width: 700 }} />
    </div>


    {/* celular com outro projeto */}
    <div
      style={{
        position: 'absolute', left: 560, top: 470, width: 200, height: 410, borderRadius: 30, overflow: 'hidden', background: '#000',
        border: '6px solid #151821', boxShadow: '0 0 0 2px rgba(0,240,255,0.55), 0 0 50px rgba(0,240,255,0.25), 0 30px 60px rgba(0,0,0,0.7)',
      }}
    >
      <Img src={staticFile('stories/lizano-mobile.webp')} style={{ width: '100%' }} />
    </div>

    {/* granulação + vinheta */}
    <AbsoluteFill>
      {new Array(500).fill(0).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: random(`x${i}`) * 1200, top: random(`y${i}`) * 900, width: 2, height: 2, background: '#fff', opacity: 0.03 + random(`o${i}`) * 0.04 }} />
      ))}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.5))' }} />
  </AbsoluteFill>
);
