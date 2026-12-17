// Teste Lemo-Opuscar — estilo "Neon Tubes" (styles/neon-tubes/STYLE.md), adaptado à BaronesLabs:
//  - tubos de vidro em placas pintadas (placa = versão escura e dessaturada da cor do tubo)
//  - partida com flicker (100% 50ms, apagado 70ms, 70%, apagado, rampa), tremor de rede ±3%
//  - a luz dos letreiros tinge a parede e se duplica no asfalto molhado; chuva 6–8 m/s
//  - câmera: "sobe do reflexo até o letreiro" (Rise from the reflection to the sign)
//  - setas "chaser" acendendo em semicolcheias
import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, easeInOutCubic, prog } from './brand';

const STREET_Y = 1330; // linha do meio-fio
const WORLD_H = 2660;

// Perfil de partida a 30fps
const strikeLevel = (f: number, start: number) => {
  const t = f - start;
  if (t < 0) return 0;
  const seq = [1, 1, 0, 0, 0.7, 0, 0.3, 0.6, 0.85];
  if (t < seq.length) return seq[t];
  return 1;
};
const shimmer = (f: number, seed: number) => 1 + 0.03 * Math.sin(f * 2.1 + seed) * Math.sin(f * 0.37 + seed * 3);

// Texto como tubo: vidro apagado (branco leitoso) → coluna de gás + halo
const TubeText: React.FC<{ level: number; size: number; children: React.ReactNode }> = ({ level, size, children }) => {
  const c = BRAND.cyan;
  return (
    <div style={{
      fontSize: size, fontWeight: 800, letterSpacing: 2, lineHeight: 1.05,
      color: level > 0.05 ? `rgba(235,255,255,${0.35 + 0.65 * level})` : 'rgba(190,220,230,0.16)',
      WebkitTextStroke: `${Math.max(2, size * 0.03)}px ${level > 0.05 ? c : 'rgba(190,220,230,0.22)'}`,
      textShadow: level > 0.05
        ? `0 0 ${6 * level}px ${c}, 0 0 ${22 * level}px ${c}, 0 0 ${60 * level}px rgba(0,240,255,${0.7 * level}), 0 0 ${130 * level}px rgba(0,240,255,${0.4 * level})`
        : '0 2px 0 rgba(255,255,255,0.05)',
    }}>{children}</div>
  );
};

const Board: React.FC<{ x: number; y: number; w: number; h: number; level: number; children: React.ReactNode }> = ({ x, y, w, h, level, children }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14,
    background: `linear-gradient(180deg, #0a2530, #061820)`,
    boxShadow: `0 20px 40px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(0,240,255,${0.05 + 0.12 * level})`,
    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
  }}>
    {/* suportes / amarras do tubo */}
    {[0.12, 0.38, 0.62, 0.88].map((p) => (
      <div key={p} style={{ position: 'absolute', left: `${p * 100}%`, top: 14, width: 10, height: 10, borderRadius: 5, background: '#2a3a40' }} />
    ))}
    {children}
  </div>
);

const Facade: React.FC<{ f: number; reflection?: boolean }> = ({ f, reflection = false }) => {
  const s1 = strikeLevel(f, 24) * shimmer(f, 1);
  const s2 = strikeLevel(f, 96) * shimmer(f, 2);
  const s3 = strikeLevel(f, 168) * shimmer(f, 3);
  const chaseStep = f >= 178 ? Math.floor((f - 178) / 2) % 6 : -1; // semicolcheias

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: STREET_Y }}>
      {/* parede de tijolo noturna */}
      <div style={{
        position: 'absolute', inset: 0, backgroundColor: '#121219',
        backgroundImage: `repeating-linear-gradient(0deg, #0a0a0e 0 4px, transparent 4px 52px),
          repeating-linear-gradient(90deg, #0a0a0e 0 4px, transparent 4px 120px)`,
      }} />
      {/* luz dos tubos tingindo a parede */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 620px 360px at 540px 470px, rgba(0,240,255,${0.32 * s1}), transparent 70%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 560px 320px at 400px 860px, rgba(0,240,255,${0.22 * s2}), transparent 70%), radial-gradient(ellipse 460px 300px at 700px 860px, rgba(255,60,220,${0.16 * s2}), transparent 70%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 600px 220px at 540px 1180px, rgba(0,240,255,${0.25 * s3}), transparent 70%)` }} />
      {/* vitrine escura e porta de enrolar no térreo */}
      <div style={{ position: 'absolute', left: 60, top: 1250, width: 960, height: 80, background: 'repeating-linear-gradient(0deg, #1b1c22 0 6px, #141519 6px 12px)' }} />

      {/* Letreiro 1 — dor */}
      <Board x={60} y={290} w={960} h={360} level={s1}>
        <TubeText level={s1} size={84}>SEU ATENDIMENTO</TubeText>
        <div style={{ height: 18 }} />
        <TubeText level={s1} size={104}>NO AUTOMÁTICO</TubeText>
      </Board>
      {/* caixa do transformador */}
      <div style={{ position: 'absolute', left: 900, top: 668, width: 90, height: 56, background: '#1c1f24', borderRadius: 6, boxShadow: '0 6px 12px rgba(0,0,0,.6)' }} />

      {/* Letreiro 2 — logo REAL em placa (PNG original; só opacidade varia) */}
      <div style={{ position: 'absolute', left: 90, top: 740, width: 900, height: 400, borderRadius: 14, background: '#070a10', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }}>
        {reflection ? <div style={{ position: 'absolute', inset: 40, borderRadius: 30, background: `radial-gradient(ellipse at 30% 50%, rgba(0,240,255,${0.35 * s2}), transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(255,60,220,${0.25 * s2}), transparent 60%)` }} /> : <Img src={staticFile('logo-full.png')} style={{ mixBlendMode: 'lighten', position: 'absolute', width: 900, left: 0, top: 8, opacity: 0.08 + 0.92 * s2 }} />}
      </div>

      {/* Letreiro 3 — CTA com setas chaser */}
      <Board x={50} y={1150} w={980} h={140} level={s3}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <TubeText level={s3} size={60}>ME CHAMA NO DIRECT</TubeText>
          <div style={{ display: 'flex', gap: 4 }}>
            {[0, 1, 2].map((i) => {
              const lit = s3 > 0.5 && (chaseStep < 0 ? false : (chaseStep - i + 6) % 6 < 3);
              return <TubeText key={i} level={lit ? s3 : 0} size={60}>›</TubeText>;
            })}
          </div>
        </div>
      </Board>
    </div>
  );
};

const Rain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {new Array(140).fill(0).map((_, i) => {
      const x = random(`x${i}`) * 1080;
      const speed = 70 + random(`s${i}`) * 25; // px/frame
      const y = ((random(`y${i}`) * 2200 + f * speed) % 2200) - 200;
      const len = 40 + random(`l${i}`) * 50;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 2, height: len, transform: 'rotate(8deg)', background: 'linear-gradient(180deg, rgba(180,240,255,0), rgba(180,240,255,0.35))' }} />;
    })}
  </AbsoluteFill>
);

export const LemoNeonTest: React.FC = () => {
  const f = useCurrentFrame();
  // câmera sobe do reflexo até os letreiros (0–80), depois push muito lento
  const rise = easeInOutCubic(prog(f, 0, 80));
  const camY = -(WORLD_H - 1920) * (1 - rise);
  const push = 1 + 0.03 * prog(f, 80, 300);
  const ripple = 6 + 3 * Math.sin(f * 0.4);

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: BRAND.font, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id="wet">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves={2} seed={f % 30} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={ripple * 4} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: WORLD_H, transform: `translateY(${camY}px) scale(${push})`, transformOrigin: '540px 900px' }}>
        <Facade f={f} />
        {/* asfalto molhado */}
        <div style={{ position: 'absolute', left: 0, top: STREET_Y, width: 1080, height: WORLD_H - STREET_Y, background: 'linear-gradient(180deg, #0d0f14, #07080b)' }} />
        <div style={{ position: 'absolute', left: 0, top: STREET_Y, width: 1080, height: 10, background: '#24262c' }} />
        {/* reflexo: fachada espelhada pela base da parede, ondulada pela chuva */}
        <div style={{ position: 'absolute', left: 0, top: STREET_Y + 10, width: 1080, height: STREET_Y, transform: 'scaleY(-1)', transformOrigin: 'center', opacity: 0.5, filter: 'url(#wet)',
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0.15) 70%, transparent)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: STREET_Y }}>
            <Facade f={f} reflection />
          </div>
        </div>
      </div>
      <Rain f={f} />
      {/* curva fílmica + vinheta + grão leve */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)' }} />
      <AbsoluteFill style={{ opacity: 0.06, backgroundImage: `radial-gradient(rgba(255,255,255,${0.5 + 0.5 * random(`g${f}`)}) 1px, transparent 1px)`, backgroundSize: '3px 3px', backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px` }} />
    </AbsoluteFill>
  );
};
