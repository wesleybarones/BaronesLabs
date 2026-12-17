// Identidade BaronesLabs — fonte única para todas as composições.
export const BRAND = {
  bg: '#0B0C11',
  cyan: '#00F0FF',
  white: '#F4FBFF',
  muted: '#8A93A6',
  font: "'Inter Display', 'Inter', sans-serif",
  cta: 'Me chama no direct',
};

export const VIDEO = { width: 1080, height: 1920, fps: 30 };

// Zona segura para Reels/Stories: evita UI do Instagram (topo ~220px, base ~380px).
export const SAFE = { top: 240, bottom: 400, side: 80 };

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp01(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
// 0→1 entre os frames a e b
export const prog = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
