// Capa premium do Reels "link da bio" v7.
// Princípios: um herói só (celular com o site, luz de estúdio), contraste tipográfico fino/pesado,
// muito respiro, detalhes em linha fina, CTA discreto. Conteúdo entre y 300 e 1640 (recorte 3:4 do grid).
import React from 'react';
import { AbsoluteFill, Img, random, staticFile } from 'remotion';
import { BRAND } from '../brand';
import { Site } from './ReelsLinkBio';

const DISPLAY = "'Inter Display'";
const MONO = "'JetBrains Mono'";

const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: 'screen' }}>
    {new Array(900).fill(0).map((_, i) => (
      <div key={i} style={{ position: 'absolute', left: random(`gx${i}`) * 1080, top: random(`gy${i}`) * 1920, width: 2, height: 2, background: '#fff', opacity: random(`go${i}`) }} />
    ))}
  </AbsoluteFill>
);

const PHONE_W = 480, PHONE_H = 880, SCALE = 0.74;

export const ReelsLinkBioCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#08090D', fontFamily: DISPLAY, color: '#fff' }}>
    {/* luz de estúdio: halo ciano atrás do celular + leve contraluz magenta (eco do logo) */}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 46% 26% at 50% 66%, rgba(0,240,255,.20), transparent 70%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 30% 18% at 66% 58%, rgba(255,46,136,.07), transparent 70%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,12,17,0) 0%, rgba(11,12,17,0) 60%, #050608 100%)' }} />

    {/* cabeçalho: marca discreta */}
    <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Img src={staticFile('logo-neon.png')} style={{ width: 84 }} />
      <span style={{ fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: 8, color: 'rgba(255,255,255,.72)' }}>BARONESLABS</span>
    </div>

    {/* título: fino + pesado */}
    <div style={{ position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center' }}>
      <div style={{ fontWeight: 200, fontSize: 104, letterSpacing: -3, lineHeight: 1.02, color: 'rgba(255,255,255,.88)' }}>
        Seu link da bio<br />merece um
      </div>
      <div style={{ fontWeight: 900, fontSize: 250, letterSpacing: -12, lineHeight: 0.9, marginTop: 6 }}>
        site<span style={{ color: BRAND.cyan, textShadow: '0 0 40px rgba(0,240,255,.6)' }}>.</span>
      </div>
    </div>

    {/* herói: celular em leve perspectiva, aro neon fino, reflexo no chão */}
    <div style={{ position: 'absolute', left: 540 - (PHONE_W * SCALE) / 2, top: 872, width: PHONE_W * SCALE, height: PHONE_H * SCALE, perspective: 1600 }}>
      <div style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${SCALE}) rotateY(-14deg) rotateX(4deg)`, transformOrigin: 'top left', transformStyle: 'preserve-3d' }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 64, background: 'linear-gradient(145deg,#1c2230,#0b0e14)',
          boxShadow: '0 0 0 2px rgba(0,240,255,.85), 0 0 30px rgba(0,240,255,.45), 0 60px 120px rgba(0,0,0,.7), inset 0 0 0 10px #0b0e14',
        }} />
        <div style={{ position: 'absolute', left: 14, top: 14, width: PHONE_W - 28, height: PHONE_H - 28, borderRadius: 52, overflow: 'hidden' }}>
          <Site f={9999} />
          <div style={{ position: 'absolute', top: 14, left: '50%', marginLeft: -60, width: 120, height: 30, borderRadius: 20, background: '#05060a' }} />
          {/* brilho de vidro */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.18) 0%, rgba(255,255,255,0) 32%)' }} />
        </div>
      </div>
    </div>
    {/* reflexo/sombra no piso */}
    <div style={{ position: 'absolute', left: 340, top: 1518, width: 400, height: 40, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,240,255,.28), transparent 70%)', filter: 'blur(6px)' }} />

    {/* rodapé: linha fina + provas + CTA discreto */}
    <div style={{ position: 'absolute', top: 1572, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: 'rgba(255,255,255,.55)' }}>
      <span style={{ width: 70, height: 1, background: 'rgba(0,240,255,.5)' }} />
      NO AR EM ATÉ 48 HRS · GARANTIA DE 7 DIAS
      <span style={{ width: 70, height: 1, background: 'rgba(0,240,255,.5)' }} />
    </div>
    <div style={{ position: 'absolute', top: 1614, left: 0, right: 0, textAlign: 'center', fontWeight: 600, fontSize: 40, letterSpacing: -0.5 }}>
      Me chama no direct <span style={{ color: BRAND.cyan }}>→</span>
    </div>

    <Grain />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 75% at 50% 50%, transparent 60%, rgba(0,0,0,.6) 100%)' }} />
  </AbsoluteFill>
);
