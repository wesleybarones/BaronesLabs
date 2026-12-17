// Teste Video ShotCraft — receitas usadas (recriadas com a identidade BaronesLabs):
//  1. ui-entrance/neon-frame-forerun  — moldura neon desenhada por duas "cabeças" + túnel de eco
//  2. camera/crash-zoom-punch (撞停款) — avanço brusco de 6f + flash de impacto + tremor decaindo
//  3. outro/logo-shrink-wordmark-lockup — anel colapsa 5.4→1 com freio de 6% e vira a logo real
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, easeInCubic, easeInOutCubic, easeOutCubic, prog } from './brand';

const W = 1080;
const FR = { x: 100, y: 560, w: 880, h: 620, r: 36 };
const midY = FR.y + FR.h / 2;

const topPath = `M${FR.x},${midY} L${FR.x},${FR.y + FR.r} Q${FR.x},${FR.y} ${FR.x + FR.r},${FR.y} L${FR.x + FR.w - FR.r},${FR.y} Q${FR.x + FR.w},${FR.y} ${FR.x + FR.w},${FR.y + FR.r} L${FR.x + FR.w},${midY}`;
const botY = FR.y + FR.h;
const botPath = `M${FR.x},${midY} L${FR.x},${botY - FR.r} Q${FR.x},${botY} ${FR.x + FR.r},${botY} L${FR.x + FR.w - FR.r},${botY} Q${FR.x + FR.w},${botY} ${FR.x + FR.w},${botY - FR.r} L${FR.x + FR.w},${midY}`;

// Tubo neon em 4 camadas de traço (sem filtro de blur: barato e nítido, como pede a receita)
const NeonStroke: React.FC<{ d: string; p: number; core: number; glow: number }> = ({ d, p, core, glow }) => {
  const dash = { pathLength: 1, strokeDasharray: `${p} 1`, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <g>
      <path d={d} {...dash} stroke={BRAND.cyan} strokeOpacity={0.1 * glow} strokeWidth={46} />
      <path d={d} {...dash} stroke={BRAND.cyan} strokeOpacity={0.3 * glow} strokeWidth={18} />
      <path d={d} {...dash} stroke={BRAND.cyan} strokeWidth={6 * core + 2} />
      <path d={d} {...dash} stroke="#ffffff" strokeWidth={2.2 * core} />
    </g>
  );
};

// Flicker determinístico de partida de tubo fluorescente
const strike = (f: number, start: number) => {
  const t = f - start;
  if (t < 0) return 0;
  const seq = [1, 0, 0, 0.7, 0, 0.4, 1];
  return t < seq.length ? seq[t] : 1;
};

const Line: React.FC<{ f: number; start: number; size: number; color: string; children: React.ReactNode }> = ({ f, start, size, color, children }) => {
  const p = easeOutCubic(prog(f, start, start + 24));
  const lift = 1 - p; // "altura" da peça acima do painel
  return (
    <div style={{ position: 'relative', height: size * 1.12, display: 'flex', justifyContent: 'center' }}>
      {/* sombra suave do mesmo formato: maior, mais difusa e deslocada quanto mais alto */}
      <div style={{
        position: 'absolute', fontSize: size, fontWeight: 900, color: 'black', letterSpacing: -2,
        opacity: 0.55 * p + 0.15 * lift, filter: `blur(${4 + 22 * lift}px)`,
        transform: `translate(${10 + 40 * lift}px, ${14 + 60 * lift}px) scale(${1 + 0.2 * lift})`,
      }}>{children}</div>
      <div style={{
        position: 'absolute', fontSize: size, fontWeight: 900, color, letterSpacing: -2,
        opacity: p, transform: `translateY(${-70 * lift}px) scale(${1 + 0.35 * lift})`,
        filter: `brightness(${0.4 + 0.6 * p})`,
        textShadow: color === BRAND.cyan ? `0 0 24px rgba(0,240,255,${0.55 * p})` : 'none',
      }}>{children}</div>
    </div>
  );
};

export const ShotcraftTest: React.FC = () => {
  const f = useCurrentFrame();

  // ---------- Cena 1 (0–150): neon-frame-forerun + crash-zoom-punch ----------
  const draw = easeOutCubic(prog(f, 0, 20));
  const thin = 1 - 0.55 * prog(f, 22, 40); // núcleo vira "fio de cabelo" após fechar
  const meetFlash = f >= 20 && f < 26 ? 1 - (f - 20) / 6 : 0;
  const panelLight = easeInOutCubic(prog(f, 24, 84));

  // crash zoom: recuo de antecipação 104–110, avanço 110–116, tremor no impacto
  const ZOOM = 1.45;
  const target = { x: 540, y: 1004 };
  const pre = -0.035 * Math.sin(Math.PI * prog(f, 104, 110));
  const push = easeInCubic(prog(f, 110, 116));
  const zoom = 1 + pre + (ZOOM - 1) * push;
  const tImp = f - 116;
  const shakeAmp = tImp >= 0 ? 14 * Math.exp(-tImp / 1.8) : 0;
  const shakeX = shakeAmp * Math.sin(tImp * 2.7);
  const shakeY = shakeAmp * Math.cos(tImp * 3.3);
  const impactFlash = tImp >= 0 && tImp < 2 ? (tImp === 0 ? 0.85 : 0.35) : 0;
  const camX = (W / 2 - target.x) * push;
  const camY = (960 - target.y) * push;

  // ---------- Cena 2 (150–205) ----------
  const s2a = easeOutCubic(prog(f, 152, 164));
  const s2b = prog(f, 162, 170);
  const s2bSlam = 1 + 0.9 * (1 - easeOutCubic(s2b));
  const s2c = easeOutCubic(prog(f, 176, 190));

  // ---------- Cena 3 (205–300): logo-shrink lockup ----------
  const ringP = prog(f, 205, 232);
  const brake = f >= 230 && f <= 240 ? Math.sin(Math.PI * prog(f, 230, 240)) * 0.06 : 0;
  const ringScale = 5.4 + (1 - 5.4) * easeInOutCubic(ringP) + brake;
  const ringFade = 1 - prog(f, 226, 236);
  const logoIn = prog(f, 228, 238);
  const logoScale = 1 + brake;
  const ctaP = easeOutCubic(prog(f, 252, 268));
  const shock = prog(f, 230, 250);

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: BRAND.font, overflow: 'hidden' }}>
      {/* grade HUD discreta */}
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(rgba(0,240,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.045) 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
      }} />

      {f < 150 && (
        <AbsoluteFill style={{ transform: `translate(${camX + shakeX}px, ${camY + shakeY}px) scale(${zoom})`, transformOrigin: `${target.x}px ${target.y}px` }}>
          {/* túnel de eco: acende do perto para o longe, apaga do meio para as pontas */}
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            {[1.22, 1.5, 1.85, 2.3].map((s, i) => {
              const on = strike(f, 22 + i * 5);
              const offOrder = [1, 0, 2, 3][i];
              const off = 1 - prog(f, 94 + offOrder * 7, 100 + offOrder * 7);
              return (
                <rect key={s} x={FR.x} y={FR.y} width={FR.w} height={FR.h} rx={FR.r} fill="none"
                  stroke={BRAND.cyan} strokeWidth={3} strokeOpacity={0.45 * on * off / (i + 1)}
                  transform={`translate(540 ${midY}) scale(${s}) translate(-540 ${-midY})`} />
              );
            })}
          </svg>
          {/* painel: escuro → aceso, com véu frio recuando da esquerda */}
          <div style={{
            position: 'absolute', left: FR.x, top: FR.y, width: FR.w, height: FR.h, borderRadius: FR.r,
            background: `rgba(17,20,30,${panelLight})`,
            boxShadow: `0 0 ${70 * panelLight}px rgba(0,240,255,${0.28 * panelLight})`,
            opacity: draw >= 1 ? 1 : 0,
          }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: FR.r, background: `linear-gradient(90deg, rgba(11,12,17,0) ${panelLight * 100}%, rgba(11,12,17,0.9) ${panelLight * 100 + 20}%)` }} />
          </div>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            <NeonStroke d={topPath} p={draw} core={thin} glow={1} />
            <NeonStroke d={botPath} p={draw} core={thin} glow={1} />
            {meetFlash > 0 && <circle cx={FR.x + FR.w} cy={midY} r={30 + 40 * (1 - meetFlash)} fill="#fff" opacity={meetFlash} />}
          </svg>
          <div style={{ position: 'absolute', left: FR.x, top: FR.y + 92, width: FR.w, textAlign: 'center' }}>
            <Line f={f} start={44} size={100} color={BRAND.white}>Seu negócio</Line>
            <Line f={f} start={54} size={100} color={BRAND.white}>ainda vive de</Line>
            <Line f={f} start={66} size={150} color={BRAND.cyan}>planilha?</Line>
          </div>
          {/* rótulo superior */}
          <div style={{ position: 'absolute', top: 440, width: '100%', textAlign: 'center', fontSize: 40, fontWeight: 700, letterSpacing: 10, color: BRAND.cyan, opacity: prog(f, 30, 44) }}>
            DIAGNÓSTICO RÁPIDO
          </div>
        </AbsoluteFill>
      )}
      {impactFlash > 0 && <AbsoluteFill style={{ background: BRAND.cyan, opacity: impactFlash * 0.5 }} />}

      {f >= 150 && f < 205 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', opacity: 1 - prog(f, 198, 205) }}>
          <div style={{ fontSize: 96, fontWeight: 800, color: BRAND.white, opacity: s2a, transform: `translateY(${30 * (1 - s2a)}px)` }}>A gente</div>
          <div style={{ fontSize: 158, fontWeight: 900, color: BRAND.cyan, letterSpacing: -4, opacity: s2b > 0 ? 1 : 0, transform: `scale(${s2bSlam})`, textShadow: '0 0 40px rgba(0,240,255,0.6)' }}>automatiza.</div>
          <div style={{ marginTop: 30, fontSize: 64, fontWeight: 600, color: BRAND.white, opacity: s2c, transform: `translateY(${24 * (1 - s2c)}px)`, maxWidth: 880, lineHeight: 1.2 }}>
            Você foca no que importa.
          </div>
        </AbsoluteFill>
      )}

      {f >= 205 && (
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            <g transform={`translate(540 820) scale(${ringScale}) rotate(${f * 3})`} opacity={ringFade}>
              <circle r={190} fill="none" stroke={BRAND.cyan} strokeOpacity={0.15} strokeWidth={30 / ringScale} pathLength={1} strokeDasharray="0.44 0.06" />
              <circle r={190} fill="none" stroke={BRAND.cyan} strokeWidth={8 / ringScale} pathLength={1} strokeDasharray="0.44 0.06" />
              <circle r={190} fill="none" stroke="#fff" strokeWidth={2.5 / ringScale} pathLength={1} strokeDasharray="0.44 0.06" />
            </g>
            {shock > 0 && shock < 1 && <circle cx={540} cy={820} r={220 + 500 * shock} fill="none" stroke={BRAND.cyan} strokeWidth={4} opacity={1 - shock} />}
          </svg>
          {/* logo REAL (PNG original, sem redesenho): só escala e opacidade */}
          <Img src={staticFile('logo-full.png')} style={{ mixBlendMode: 'lighten',
            position: 'absolute', width: 980, left: 50, top: 820 - 418 / 2,
            opacity: logoIn, transform: `scale(${logoScale})`,
          }} />
          <div style={{ position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', opacity: ctaP, transform: `translateY(${40 * (1 - ctaP)}px)` }}>
            <div style={{
              border: `4px solid ${BRAND.cyan}`, borderRadius: 999, padding: '30px 64px',
              fontSize: 68, fontWeight: 800, color: BRAND.white, boxShadow: '0 0 40px rgba(0,240,255,0.35), inset 0 0 30px rgba(0,240,255,0.15)',
            }}>
              {BRAND.cta} <span style={{ color: BRAND.cyan }}>→</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* vinheta */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
