// Stories "Projetos no ar" — 6 telas 1080x1920 para postar em sequência.
// Texto sempre entre y 250 e 1600 (barra de perfil em cima, caixa de resposta embaixo).
import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, easeInOutCubic, easeOutCubic, prog } from '../brand';

const MONO = "'JetBrains Mono', monospace";

const rise = (f: number, at: number, dist = 40) => {
  const t = easeOutCubic(prog(f, at, at + 16));
  return { opacity: t, transform: `translateY(${(1 - t) * dist}px)` };
};

const Backdrop: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: '#08090D' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 42%, rgba(0,240,255,0.13), transparent 70%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 35% at 85% 95%, rgba(255,0,170,0.06), transparent 70%)' }} />
  </>
);

const Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {new Array(700).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: random(`gx${i}`) * 1080,
            top: random(`gy${i}`) * 1920,
            width: 2,
            height: 2,
            background: '#fff',
            opacity: 0.03 + random(`go${i}`) * 0.04,
          }}
        />
      ))}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(0,0,0,0.55))' }} />
  </>
);

const Label: React.FC<{ children: React.ReactNode; top: number; f: number; at?: number }> = ({ children, top, f, at = 0 }) => (
  <div style={{ position: 'absolute', top, left: 80, right: 80, fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: BRAND.cyan, ...rise(f, at, 20) }}>
    {children}
  </div>
);

// ───────────────────────── 1 · abertura (com rosto)
const Abertura: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = 1.08 - 0.08 * easeOutCubic(prog(f, 0, 150));
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white }}>
      <Backdrop />
      <div
        style={{
          position: 'absolute', left: 200, top: 270, width: 680, height: 820, borderRadius: 48, overflow: 'hidden',
          boxShadow: `0 0 0 2px rgba(0,240,255,0.55), 0 0 80px rgba(0,240,255,0.25)`, ...rise(f, 0, 30),
        }}
      >
        <Img src={staticFile('stories/founder.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 60%, rgba(8,9,13,0.85))' }} />
        <div style={{ position: 'absolute', left: 36, bottom: 30, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: BRAND.white }}>
          WESLEY · BARONESLABS
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1160, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 96, fontWeight: 300, lineHeight: 1.05, ...rise(f, 14) }}>3 negócios.</div>
        <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, ...rise(f, 24) }}>
          3 sites no ar<span style={{ color: BRAND.cyan }}>.</span>
        </div>
        <div style={{ marginTop: 44, fontSize: 44, fontWeight: 500, color: BRAND.muted, ...rise(f, 40) }}>
          Te mostro cada um <span style={{ color: BRAND.cyan }}>→</span>
        </div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

// ───────────────────────── 2-4 · projeto (site rolando dentro do navegador)
type Projeto = {
  n: number;
  nome: string;
  segmento: string;
  dominio: string;
  shot: string;
  scroll: number; // quanto rolar (px na escala da tela)
  review?: { texto: string; autor: string };
};

const WIN = { x: 70, y: 540, w: 940, h: 820, bar: 58 };

const ProjetoTela: React.FC<{ p: Projeto }> = ({ p }) => {
  const f = useCurrentFrame();
  const s = easeInOutCubic(prog(f, 34, 186));
  const enter = easeOutCubic(prog(f, 6, 26));
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white }}>
      <Backdrop />
      <Label top={280} f={f}>{`// PROJETO ${String(p.n).padStart(2, '0')} / 03`}</Label>
      <div style={{ position: 'absolute', top: 326, left: 80, right: 80, fontSize: 92, fontWeight: 850, letterSpacing: -2, lineHeight: 1.02, ...rise(f, 4) }}>
        {p.nome}
      </div>
      <div style={{ position: 'absolute', top: 440, left: 80, right: 80, fontSize: 36, fontWeight: 400, color: BRAND.muted, ...rise(f, 10) }}>
        {p.segmento}
      </div>

      {/* janela do navegador */}
      <div
        style={{
          position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 28, overflow: 'hidden',
          background: '#11131A', boxShadow: '0 0 0 2px rgba(0,240,255,0.5), 0 0 70px rgba(0,240,255,0.22), 0 40px 80px rgba(0,0,0,0.6)',
          opacity: enter, transform: `translateY(${(1 - enter) * 60}px) scale(${0.96 + 0.04 * enter})`,
        }}
      >
        <div style={{ height: WIN.bar, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', background: '#151821', borderBottom: '1px solid #232838' }}>
          {['#3a4152', '#3a4152', '#3a4152'].map((c, i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, height: 34, borderRadius: 17, background: '#0D0F15', display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: MONO, fontSize: 20, color: '#B9C2D3' }}>
            <span style={{ color: BRAND.cyan, marginRight: 10 }}>●</span>
            {p.dominio}
          </div>
        </div>
        <div style={{ position: 'relative', height: WIN.h - WIN.bar, overflow: 'hidden' }}>
          <Img src={staticFile(`stories/${p.shot}`)} style={{ position: 'absolute', left: 0, top: -p.scroll * s, width: WIN.w }} />
        </div>
      </div>

      {p.review ? (
        <div style={{ position: 'absolute', top: 1400, left: 80, right: 80, ...rise(f, 50, 24) }}>
          <div style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.3 }}>
            <span style={{ color: BRAND.cyan }}>“</span>
            {p.review.texto}
            <span style={{ color: BRAND.cyan }}>”</span>
          </div>
          <div style={{ marginTop: 18, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: BRAND.muted }}>
            ★★★★★ · {p.review.autor}
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', top: 1420, left: 80, right: 80, ...rise(f, 50, 24) }}>
          <div style={{ fontSize: 40, fontWeight: 300, lineHeight: 1.25 }}>
            Uma vitrine à altura da <b style={{ fontWeight: 800 }}>marca</b>.
          </div>
          <div style={{ marginTop: 18, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: BRAND.cyan }}>↗ {p.dominio.toUpperCase()}</div>
        </div>
      )}
      <Finish />
    </AbsoluteFill>
  );
};

export const PROJETOS: Projeto[] = [
  {
    n: 1,
    nome: 'Lizano',
    segmento: 'Marca de semijoias',
    dominio: 'lizano.com.br',
    shot: 'lizano_full.png',
    scroll: 1900,
  },
  {
    n: 2,
    nome: 'Dra. Laryssa Vargas',
    segmento: 'Harmonização facial · São Gonçalo',
    dominio: 'dralaryssavargas.com.br',
    shot: 'laryssa_full.png',
    scroll: 1900,
    review: { texto: 'Ficou simplesmente maravilhoso, muito profissional, moderno e exatamente como eu queria.', autor: 'LARYSSA VARGAS · GOOGLE' },
  },
  {
    n: 3,
    nome: 'Papel de Parede RJ',
    segmento: 'Papel de parede · Rio de Janeiro',
    dominio: 'papeldeparederj.com.br',
    shot: 'papel_full.png',
    scroll: 1900,
    review: { texto: 'Precisava muito de um site com a minha cara e a BaronesLabs me deu isso!', autor: 'IURY · PAPEL DE PAREDE RJ' },
  },
];

export const StoryProjeto1: React.FC = () => <ProjetoTela p={PROJETOS[0]} />;
export const StoryProjeto2: React.FC = () => <ProjetoTela p={PROJETOS[1]} />;
export const StoryProjeto3: React.FC = () => <ProjetoTela p={PROJETOS[2]} />;

// ───────────────────────── 5 · pergunta (espaço livre para a enquete)
const Pergunta: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white }}>
      <Backdrop />
      <Label top={300} f={f}>// SUA VEZ</Label>
      <div style={{ position: 'absolute', top: 360, left: 80, right: 80 }}>
        <div style={{ fontSize: 112, fontWeight: 250, lineHeight: 1.02, ...rise(f, 4) }}>E o seu</div>
        <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1.02, ...rise(f, 12) }}>
          negócio<span style={{ color: BRAND.cyan }}>?</span>
        </div>
        <div style={{ marginTop: 40, fontSize: 46, fontWeight: 400, color: BRAND.muted, lineHeight: 1.25, ...rise(f, 24) }}>
          Já tem um site que trabalha por você enquanto você atende?
        </div>
      </div>
      {/* área reservada para a enquete (y 1050–1450) */}
      <div style={{ position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: BRAND.cyan, opacity: (0.45 + 0.55 * pulse) * easeOutCubic(prog(f, 36, 52)) }}>
        ↑ VOTA AÍ
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

// ───────────────────────── 6 · fechamento
const Fechamento: React.FC = () => {
  const f = useCurrentFrame();
  const glow = 0.6 + 0.4 * Math.sin(f / 12);
  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, color: BRAND.white }}>
      <Backdrop />
      <div style={{ position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...rise(f, 0, 20) }}>
        <Img src={staticFile('logo-neon.png')} style={{ width: 300, filter: `drop-shadow(0 0 ${20 + 20 * glow}px rgba(0,240,255,0.45))` }} />
      </div>
      <div style={{ position: 'absolute', top: 660, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 12, ...rise(f, 8, 16) }}>
        BARONESLABS
      </div>
      <div style={{ position: 'absolute', top: 820, left: 80, right: 80, textAlign: 'center' }}>
        <div style={{ fontSize: 84, fontWeight: 250, lineHeight: 1.06, ...rise(f, 16) }}>O próximo</div>
        <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.06, ...rise(f, 22) }}>
          pode ser o seu<span style={{ color: BRAND.cyan }}>.</span>
        </div>
        <div style={{ marginTop: 34, fontSize: 40, color: BRAND.muted, ...rise(f, 30) }}>No ar em até 48 hrs.</div>
      </div>
      <div style={{ position: 'absolute', top: 1260, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...rise(f, 40, 20) }}>
        <div
          style={{
            padding: '30px 64px', borderRadius: 999, background: BRAND.cyan, color: '#061015', fontSize: 46, fontWeight: 800,
            boxShadow: `0 0 ${30 + 30 * glow}px rgba(0,240,255,0.5)`,
          }}
        >
          {BRAND.cta} →
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1420, left: 0, right: 0, textAlign: 'center', fontSize: 36, color: BRAND.white, ...rise(f, 50, 16) }}>
        Escreve <b style={{ color: BRAND.cyan }}>SITE</b> que eu te respondo.
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

export const StoryAbertura = Abertura;
export const StoryPergunta = Pergunta;
export const StoryFechamento = Fechamento;
