// Reels "link da bio" v7 — remontagem visual sobre a narração original (limpa, sem SFX).
// Tempos (s) medidos na narração: ver motion/reels-link-bio/README.md.
// Receitas ShotCraft usadas: neon-frame-forerun (moldura do celular), crash-zoom-punch (06),
// glow-flyline-moves (callouts), slam-entrance-moves (cards), logo-shrink-wordmark-lockup (final).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, easeInCubic, easeInOutCubic, easeOutCubic, prog } from '../brand';

const FPS = 30;
const s = (sec: number) => sec * FPS;
const PH = { x: 300, y: 640, w: 480, h: 880, r: 64 }; // celular (zona segura do Reels)
const back = (t: number) => { const c = 1.9; const x = Math.min(1, Math.max(0, t)) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };

// ---------- texto cinético sincronizado à fala ----------
type Phrase = { text: string; start: number; end: number };
const Kinetic: React.FC<{ f: number; phrases: Phrase[]; accent: string[]; size: number; top: number }> = ({ f, phrases, accent, size, top }) => {
  const words: { w: string; t: number }[] = [];
  for (const p of phrases) {
    const ws = p.text.split(' ');
    const total = ws.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0;
    for (const w of ws) { words.push({ w, t: p.start + (p.end - p.start) * (acc / total) - 0.06 }); acc += w.length + 1; }
  }
  return (
    <div style={{ position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1.5 }}>
      {words.map(({ w, t }, i) => {
        const p = easeOutCubic(prog(f, s(t), s(t) + 6));
        const isAcc = accent.includes(w.replace(/[?.!,]/g, ''));
        return (
          <span key={i} style={{
            display: 'inline-block', marginRight: '0.26em', opacity: p,
            transform: `translateY(${(1 - p) * 26}px)`, color: isAcc ? BRAND.cyan : BRAND.white,
            textShadow: isAcc ? `0 0 28px rgba(0,240,255,${0.5 * p})` : 'none',
          }}>{w}</span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ f: number; text: string; at: number }> = ({ f, text, at }) => {
  const p = prog(f, s(at), s(at) + 8);
  return (
    <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: 'DejaVu Sans Mono, monospace', fontSize: 30, letterSpacing: 6, color: BRAND.cyan, opacity: 0.85 * p }}>
      {text.slice(0, Math.round(text.length * p))}
    </div>
  );
};

// ---------- celular com moldura neon desenhada (neon-frame-forerun) ----------
const Phone: React.FC<{ f: number; drawAt: number; children: React.ReactNode; dim?: number }> = ({ f, drawAt, children, dim = 0 }) => {
  const d = easeOutCubic(prog(f, s(drawAt), s(drawAt) + 20));
  const lit = easeInOutCubic(prog(f, s(drawAt) + 12, s(drawAt) + 34));
  const { x, y, w, h, r } = PH;
  const path = `M${x},${y + h / 2} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} Z`;
  return (
    <>
      <div style={{ position: 'absolute', left: x + 14, top: y + 14, width: w - 28, height: h - 28, borderRadius: r - 14, overflow: 'hidden', background: '#10131b', opacity: lit, filter: `brightness(${1 - dim * 0.55}) saturate(${1 - dim})` }}>
        {children}
        <div style={{ position: 'absolute', top: 14, left: '50%', marginLeft: -60, width: 120, height: 30, borderRadius: 20, background: '#05060a' }} />
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {[[40, 0.08], [16, 0.25], [6, 1]].map(([sw, op]) => (
          <path key={sw} d={path} fill="none" stroke={BRAND.cyan} strokeWidth={sw} strokeOpacity={op} pathLength={1} strokeDasharray={`${d} 1`} strokeLinecap="round" />
        ))}
        <path d={path} fill="none" stroke="#fff" strokeWidth={1.6} pathLength={1} strokeDasharray={`${d} 1`} />
      </svg>
    </>
  );
};

// ---------- telas ----------
const LinkTree: React.FC<{ f: number }> = ({ f }) => {
  const btns = ['WhatsApp', 'Agendamento', 'Serviços', 'Localização', 'Avaliações', 'Promoções'];
  const tap = prog(f, s(1.5), s(2.1));
  return (
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 92, fontFamily: BRAND.font }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: 'linear-gradient(135deg,#2a3242,#1a1f2b)', border: '3px solid #2f3848' }} />
      <div style={{ marginTop: 16, fontSize: 30, color: '#9aa3b5', fontWeight: 600 }}>@seunegocio</div>
      {/* link da bio sendo tocado */}
      <div style={{ marginTop: 14, fontSize: 26, color: BRAND.cyan, fontWeight: 700, position: 'relative' }}>
        🔗 link na bio
        {tap > 0 && tap < 1 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 160 * tap, height: 160 * tap, marginLeft: -80 * tap, marginTop: -80 * tap, borderRadius: '50%', border: `4px solid ${BRAND.cyan}`, opacity: 1 - tap }} />}
      </div>
      <div style={{ marginTop: 28, width: 380, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {btns.map((b, i) => {
          const at = 2.9 + i * 0.22;
          const p = back(prog(f, s(at), s(at) + 9));
          return (
            <div key={b} style={{
              height: 66, borderRadius: 16, border: '2px solid #313948', background: '#171b25', color: '#c9d0dc',
              fontSize: 30, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: prog(f, s(at), s(at) + 4), transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})`,
            }}>{b}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Site: React.FC<{ f: number }> = ({ f }) => {
  const rise = (at: number) => { const p = easeOutCubic(prog(f, s(at), s(at) + 10)); return { opacity: p, transform: `translateY(${(1 - p) * 30}px)` }; };
  return (
    <AbsoluteFill style={{ background: '#f6f8fb', fontFamily: BRAND.font, color: '#0d1117', padding: '70px 28px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 800, ...rise(5.3) }}>
        <div style={{ width: 40, height: 22, borderRadius: 6, background: BRAND.cyan }} /> Barbearia FG
      </div>
      <div style={{ marginTop: 22, fontSize: 44, fontWeight: 900, lineHeight: 1.05, letterSpacing: -1, ...rise(5.45) }}>Corte, barba e estilo no seu horário.</div>
      <div style={{ marginTop: 20, height: 190, borderRadius: 20, background: 'linear-gradient(135deg,#0b2a33 0%,#0e3c48 45%,#00b8c4 100%)', position: 'relative', overflow: 'hidden', ...rise(5.6) }}>
        <div style={{ position: 'absolute', right: -30, top: -30, width: 180, height: 180, borderRadius: 90, background: 'rgba(0,240,255,0.35)' }} />
        <div style={{ position: 'absolute', left: 22, bottom: 18, color: '#fff', fontSize: 24, fontWeight: 700 }}>✂ Agende em 1 minuto</div>
      </div>
      <div style={{ marginTop: 20, height: 74, borderRadius: 40, background: '#25D366', color: '#fff', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', ...rise(5.75) }}>Chamar no WhatsApp</div>
      <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 26, fontWeight: 600, color: '#2b3340', ...rise(5.9) }}>
        <div>● Serviços e valores na loja</div>
        <div>● Horários: seg a sáb</div>
        <div>● Como chegar</div>
      </div>
    </AbsoluteFill>
  );
};

const Chat: React.FC<{ f: number }> = ({ f }) => {
  const typing = f >= s(11.3) && f < s(12.1);
  const msg = back(prog(f, s(12.1), s(12.1) + 10));
  const read = prog(f, s(13.6), s(13.9));
  return (
    <AbsoluteFill style={{ background: '#e9e2d8', fontFamily: BRAND.font }}>
      <div style={{ height: 150, background: '#0b5e54', display: 'flex', alignItems: 'flex-end', padding: '0 24px 22px', gap: 14, color: '#fff' }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: '#d9fdf3' }} />
        <div><div style={{ fontSize: 30, fontWeight: 800 }}>Seu negócio</div><div style={{ fontSize: 22, opacity: 0.85 }}>{typing ? 'digitando…' : 'online'}</div></div>
      </div>
      {typing && (
        <div style={{ margin: '30px 24px', width: 110, height: 60, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: '#8a8f98', opacity: 0.4 + 0.6 * Math.abs(Math.sin((f / 6) + i)) }} />)}
        </div>
      )}
      {f >= s(12.1) && (
        <div style={{ margin: '30px 24px', maxWidth: 380, padding: '20px 22px 14px', borderRadius: '6px 26px 26px 26px', background: '#fff', fontSize: 31, lineHeight: 1.3, color: '#101418', transformOrigin: 'top left', transform: `scale(${msg})`, boxShadow: '0 4px 10px rgba(0,0,0,0.12)' }}>
          Olá! Vi seu site e quero um orçamento. Pode me passar os horários?
          <div style={{ textAlign: 'right', fontSize: 20, color: read > 0.5 ? '#34b7f1' : '#8a8f98', marginTop: 6 }}>19:45 ✓✓</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// callout com linha de luz partindo do celular (glow-flyline)
const Callout: React.FC<{ f: number; at: number; text: string; from: [number, number]; to: [number, number] }> = ({ f, at, text, from, to }) => {
  const line = easeOutCubic(prog(f, s(at), s(at) + 7));
  const chip = back(prog(f, s(at) + 5, s(at) + 14));
  const x = from[0] + (to[0] - from[0]) * line; const y = from[1] + (to[1] - from[1]) * line;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={from[0]} y1={from[1]} x2={x} y2={y} stroke={BRAND.cyan} strokeWidth={10} strokeOpacity={0.18 * line} />
        <line x1={from[0]} y1={from[1]} x2={x} y2={y} stroke={BRAND.cyan} strokeWidth={3} strokeOpacity={line} />
        <circle cx={from[0]} cy={from[1]} r={9} fill={BRAND.cyan} opacity={line} />
      </svg>
      <div style={{
        position: 'absolute', left: to[0], top: to[1], transform: `translate(-50%,-50%) scale(${chip})`,
        padding: '12px 22px', borderRadius: 16, background: BRAND.cyan, color: BRAND.bg, fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap',
        boxShadow: '0 0 40px rgba(0,240,255,0.55)',
      }}>{text}</div>
    </>
  );
};

const Card: React.FC<{ f: number; at: number; i: number; children: React.ReactNode }> = ({ f, at, i, children }) => {
  const p = prog(f, s(at), s(at) + 8);
  const slam = 1 + 0.6 * (1 - easeOutCubic(p));
  const tImp = f - (s(at) + 8);
  const shake = tImp >= 0 ? 8 * Math.exp(-tImp / 2) * Math.sin(tImp * 3) : 0;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 28, width: 920, minHeight: 200, padding: '28px 40px', boxSizing: 'border-box',
      borderRadius: 28, background: 'rgba(18,22,32,0.92)', border: '2px solid rgba(0,240,255,0.35)',
      boxShadow: `0 0 ${40 * p}px rgba(0,240,255,0.18)`, opacity: easeInCubic(Math.min(1, p * 1.6)),
      transform: `scale(${slam}) translateX(${shake}px)`,
    }}>
      <div style={{ fontFamily: 'DejaVu Sans Mono, monospace', fontSize: 40, color: BRAND.cyan, fontWeight: 700 }}>0{i}</div>
      <div style={{ fontSize: 64, fontWeight: 800, color: BRAND.white, lineHeight: 1.1 }}>{children}</div>
    </div>
  );
};

// ---------- composição ----------
export const ReelsLinkBio: React.FC = () => {
  const f = useCurrentFrame();

  // transições com crash-zoom (06) + flash nas pausas da fala
  const flash = (at: number) => { const t = f - s(at); return t >= 0 && t < 4 ? [0.55, 0.3, 0.12, 0.04][t] : 0; };
  const zoomOut = (a: number, b: number) => 1 + 0.9 * easeInCubic(prog(f, s(a), s(b)));

  const s1 = f < s(4.95);
  const s2 = f >= s(4.95) && f < s(10.95);
  const s3 = f >= s(10.95) && f < s(15.2);
  const s4 = f >= s(15.2) && f < s(21.85);
  const s5 = f >= s(21.85);

  // final: anel colapsa e vira a logo real
  const ringP = prog(f, s(21.85), s(22.6));
  const brake = f >= s(22.55) && f <= s(22.9) ? Math.sin(Math.PI * prog(f, s(22.55), s(22.9))) * 0.06 : 0;
  const ringScale = 5.4 + (1 - 5.4) * easeInOutCubic(ringP) + brake;
  const logoIn = prog(f, s(22.45), s(22.8));
  const wordIn = easeOutCubic(prog(f, s(22.7), s(23.1)));
  const cta = back(prog(f, s(22.06), s(22.06) + 12));
  const handle = prog(f, s(23.4), s(23.9));

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: BRAND.font, overflow: 'hidden' }}>
      <Audio src={staticFile('reels-link-bio/narracao.wav')} />
      <AbsoluteFill style={{
        backgroundImage: 'linear-gradient(rgba(0,240,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.04) 1px, transparent 1px)',
        backgroundSize: '60px 60px', backgroundPosition: `0 ${-(f * 0.6) % 60}px`,
      }} />

      {s1 && (
        <AbsoluteFill style={{ transform: `scale(${zoomOut(4.45, 4.95)})`, transformOrigin: '540px 1080px' }}>
          <Tag f={f} text="// 01 DIAGNÓSTICO" at={0} />
          <Kinetic f={f} size={86} top={320} accent={['link', 'bio', 'botões']} phrases={[
            { text: 'Seu cliente toca no link da bio', start: 0.28, end: 2.74 },
            { text: 'e encontra uma lista', start: 2.84, end: 3.66 },
            { text: 'de botões?', start: 3.72, end: 4.28 },
          ]} />
          <Phone f={f} drawAt={0.1} dim={prog(f, s(4.1), s(4.5)) * 0.8}><LinkTree f={f} /></Phone>
        </AbsoluteFill>
      )}

      {s2 && (
        <AbsoluteFill>
          <Tag f={f} text="// 02 SOLUÇÃO" at={4.95} />
          <Kinetic f={f} size={92} top={320} accent={['site']} phrases={[
            { text: 'E se ele encontrasse o seu site?', start: 5.38, end: 6.88 },
          ]} />
          <Phone f={f} drawAt={4.95}><Site f={f} /></Phone>
          <Callout f={f} at={7.32} text="Serviços" from={[PH.x + 30, 1253]} to={[165, 1120]} />
          <Callout f={f} at={7.9} text="Horários" from={[PH.x + 30, 1296]} to={[165, 1260]} />
          <Callout f={f} at={8.54} text="Como chegar" from={[PH.x + 30, 1339]} to={[170, 1400]} />
          <Callout f={f} at={9.44} text="WhatsApp" from={[PH.x + PH.w - 40, 1177]} to={[900, 960]} />
        </AbsoluteFill>
      )}

      {s3 && (
        <AbsoluteFill style={{ transform: `scale(${zoomOut(14.75, 15.2)})`, transformOrigin: '540px 1000px' }}>
          <Tag f={f} text="// 03 RESULTADO" at={10.95} />
          <Kinetic f={f} size={92} top={320} accent={['chama', 'quer']} phrases={[
            { text: 'Ele te chama', start: 11.24, end: 12.4 },
            { text: 'já sabendo o que quer.', start: 12.4, end: 14.5 },
          ]} />
          <Phone f={f} drawAt={10.95}><Chat f={f} /></Phone>
        </AbsoluteFill>
      )}

      {s4 && (
        <AbsoluteFill style={{ alignItems: 'center' }}>
          <Tag f={f} text="// 04 COMO FUNCIONA" at={15.2} />
          <div style={{ position: 'absolute', top: 420, display: 'flex', flexDirection: 'column', gap: 44, alignItems: 'center' }}>
            <Card f={f} at={15.66} i={1}>Site no ar a partir de <span style={{ color: BRAND.cyan }}>48h</span></Card>
            <Card f={f} at={17.78} i={2}>Garantia de <span style={{ color: BRAND.cyan }}>7 dias</span></Card>
            <Card f={f} at={19.2} i={3}>Feito <span style={{ color: BRAND.cyan }}>pra você.</span></Card>
            <Card f={f} at={19.82} i={4}>
              <span>Nada de template{' '}
                <span style={{ position: 'relative', color: f >= s(20.6) ? BRAND.cyan : BRAND.white }}>com nome trocado.
                  <span style={{ position: 'absolute', left: 0, top: '55%', height: 6, background: BRAND.cyan, width: `${100 * easeOutCubic(prog(f, s(20.6), s(21.1)))}%`, boxShadow: '0 0 14px #00F0FF' }} />
                </span>
              </span>
            </Card>
          </div>
        </AbsoluteFill>
      )}

      {s5 && (
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            <g transform={`translate(540 740) scale(${ringScale}) rotate(${f * 3})`} opacity={1 - prog(f, s(22.4), s(22.75))}>
              <circle r={190} fill="none" stroke={BRAND.cyan} strokeOpacity={0.15} strokeWidth={30 / ringScale} pathLength={1} strokeDasharray="0.44 0.06" />
              <circle r={190} fill="none" stroke={BRAND.cyan} strokeWidth={8 / ringScale} pathLength={1} strokeDasharray="0.44 0.06" />
            </g>
          </svg>
          {/* logo neon NOVO (motion/brand/logo-neon-icone.png), sem redesenho: só escala/opacidade */}
          <Img src={staticFile('logo-neon.png')} style={{ position: 'absolute', width: 620, left: 230, top: 740 - 310, opacity: logoIn, transform: `scale(${1 + brake})` }} />
          <div style={{ position: 'absolute', top: 1075, width: '100%', textAlign: 'center', fontSize: 76, fontWeight: 900, letterSpacing: 6, color: BRAND.white, opacity: wordIn, transform: `translateY(${(1 - wordIn) * 20}px)` }}>BARONESLABS</div>
          <div style={{ position: 'absolute', top: 1250, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${cta})`, border: `4px solid ${BRAND.cyan}`, borderRadius: 999, padding: '30px 64px', fontSize: 70, fontWeight: 800, color: BRAND.white, boxShadow: '0 0 40px rgba(0,240,255,0.35), inset 0 0 30px rgba(0,240,255,0.15)' }}>
              {BRAND.cta} <span style={{ color: BRAND.cyan }}>→</span>
            </div>
          </div>
          <div style={{ position: 'absolute', top: 1445, width: '100%', textAlign: 'center', fontSize: 40, color: BRAND.muted, fontWeight: 600, opacity: handle }}>@wesleybarones</div>
        </AbsoluteFill>
      )}

      {[4.95, 10.95, 15.2, 21.85].map((t) => flash(t) > 0 && <AbsoluteFill key={t} style={{ background: BRAND.cyan, opacity: flash(t) * 0.5 }} />)}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)', pointerEvents: 'none' }} />
      <Sequence from={0} durationInFrames={1}><></></Sequence>
    </AbsoluteFill>
  );
};
