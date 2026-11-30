/**
 * Rosto feminino abstrato gerado por código (não é de nenhuma pessoa real).
 * Um elipsoide de cabeça recebe um "relevo" facial (testa, olhos, nariz,
 * maçãs, lábios, queixo) e é amostrado em pontos, com mais densidade nos
 * traços para o rosto ser legível só com partículas.
 *
 * Coordenadas: y para cima, z para a frente do rosto, x para a direita.
 */

const g = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) =>
  Math.exp(-(((x - cx) ** 2) / (2 * sx * sx) + ((y - cy) ** 2) / (2 * sy * sy)))

/** Relevo frontal (deslocamento em z) em coordenadas normalizadas do rosto. */
export function relevo(x: number, y: number) {
  return relevoBase(x, y) * 1.75
}

function relevoBase(x: number, y: number) {
  const ax = Math.abs(x)
  let d = 0
  // testa levemente arredondada e arco das sobrancelhas
  d += 0.05 * g(ax, y, 0.3, 0.3, 0.16, 0.05)
  // cavidade dos olhos
  d -= 0.075 * g(ax, y, 0.31, 0.13, 0.12, 0.07)
  // pálpebra fechada (linha suave)
  d += 0.025 * g(ax, y, 0.31, 0.11, 0.09, 0.015)
  // ponte e dorso do nariz (cresce até a ponta)
  const t = Math.min(1, Math.max(0, (0.2 - y) / 0.4))
  d += (0.03 + 0.13 * t * t) * g(x, y, 0, 0.0, 0.07 + 0.05 * t, 0.24) * (y < 0.24 ? 1 : 0.2)
  // ponta e asas do nariz
  d += 0.035 * g(x, y, 0, -0.17, 0.09, 0.05)
  d += 0.03 * g(ax, y, 0.09, -0.2, 0.05, 0.04)
  // maçãs do rosto
  d += 0.06 * g(ax, y, 0.42, -0.06, 0.15, 0.12)
  // filtro labial e lábios
  d += 0.03 * g(x, y, 0, -0.3, 0.05, 0.04)
  d += 0.075 * g(x, y, 0, -0.385, 0.17, 0.04) // lábio superior
  d -= 0.03 * g(x, y, 0, -0.435, 0.2, 0.012) // linha da boca
  d += 0.08 * g(x, y, 0, -0.485, 0.15, 0.045) // lábio inferior
  // queixo
  d += 0.05 * g(x, y, 0, -0.72, 0.14, 0.08)
  d -= 0.03 * g(x, y, 0, -0.58, 0.12, 0.03)
  return d
}

/** Quanto um ponto do rosto é "traço marcante" (0–1), para concentrar partículas. */
function destaque(x: number, y: number) {
  const ax = Math.abs(x)
  return Math.min(
    1,
    g(ax, y, 0.31, 0.13, 0.12, 0.06) * 0.9 +
      g(x, y, 0, -0.08, 0.08, 0.2) * 0.9 +
      g(x, y, 0, -0.44, 0.2, 0.08) * 1.2 +
      g(ax, y, 0.3, 0.3, 0.16, 0.04) * 0.6 +
      g(x, y, 0, -0.7, 0.16, 0.08) * 0.5,
  )
}

/** Raio horizontal da cabeça na altura y (afina na mandíbula e no queixo). */
function largura(y: number) {
  if (y > -0.2) return 0.74
  const t = Math.min(1, (-0.2 - y) / 0.78)
  return 0.74 - 0.46 * t * t
}

export type PontoRosto = [number, number, number]

/** Ponto da superfície da cabeça na direção (u, v): u ao redor do eixo y, v altura. */
export function superficie(u: number, v: number): PontoRosto {
  const y = Math.sin(v) * 1.02
  const cy = Math.cos(v)
  const rx = largura(y) * cy
  const rz = 0.88 * cy
  let x = Math.sin(u) * rx
  let z = Math.cos(u) * rz
  if (z > 0) {
    // rosto: achata a frente e aplica o relevo
    const fx = x / 0.74
    const fy = y
    const peso = Math.min(1, z / (0.88 * 0.35))
    z = z * 0.92 + relevo(fx, fy) * peso
  }
  return [x, y, z]
}

function rand(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Gera `n` pontos: rosto denso na frente, nuca rarefeita e um início de pescoço. */
export function gerarRosto(n: number): Float32Array {
  const r = rand(44790)
  const out = new Float32Array(n * 3)
  let i = 0
  let guarda = 0
  while (i < n && guarda < n * 40) {
    guarda++
    const tipo = r()
    let p: PontoRosto
    if (tipo < 0.12) {
      // contorno do perfil: faixa estreita no centro do rosto, da testa ao pescoço
      const y = 0.75 - r() * 1.6
      const x = (r() - 0.5) * 0.09
      const v = Math.asin(Math.max(-1, Math.min(1, y / 1.02)))
      const rx = largura(y) * Math.cos(v)
      const u = Math.asin(Math.max(-1, Math.min(1, x / Math.max(rx, 0.01))))
      p = y > -0.82 ? superficie(u, v) : [x, y, 0.2 + (y + 0.82) * 0.25]
    } else if (tipo < 0.72) {
      const u = (r() * 2 - 1) * Math.PI
      const v = Math.asin(r() * 2 - 1) * 0.98
      p = superficie(u, v)
      const frente = p[2] > 0.05
      const aceitar = frente
        ? 0.35 + 0.65 * destaque(p[0] / 0.78, p[1]) + (Math.abs(p[1]) < 0.85 ? 0.15 : 0)
        : 0.12
      if (r() > aceitar) continue
    } else if (tipo < 0.78) {
      // pescoço afunilado, levemente inclinado para trás
      const a = (r() * 2 - 1) * Math.PI
      const k = r()
      const y = -0.78 - k * 0.95
      const raio = 0.3 + k * 0.05
      p = [Math.sin(a) * raio, y, Math.cos(a) * raio * 0.95 - 0.12 - k * 0.12]
      if (r() > (Math.cos(a) > 0.4 ? 0.7 : 0.25) * (1 - k * 0.6)) continue
    } else {
      // cabelo: cobre o alto e a parte de trás da cabeça e cai em fios pelas costas
      const fio = Math.floor(r() * 90)
      const rf = rand(fio * 977 + 3)
      // raiz do fio: da linha do cabelo (frente/alto) até a nuca
      const u0 = Math.PI * (0.18 + rf() * 1.64) // evita o rosto (u perto de 0)
      const v0 = 0.45 + rf() * 0.95
      const raiz = superficie(u0, Math.min(v0, 1.45))
      const k = r()
      const desce = k * k * 2.4
      const onda = Math.sin(k * 7 + fio * 1.7) * 0.06 * k
      const fora = 1.06 + k * 0.12
      p = [
        raiz[0] * fora + onda,
        raiz[1] * (1 - k * 0.15) - desce,
        raiz[2] * fora - k * 0.5 - 0.05,
      ]
      p[0] += (r() - 0.5) * 0.02
      p[2] += (r() - 0.5) * 0.02
      // o cabelo não passa na frente do rosto
      if (p[2] > 0.2 && p[1] < 0.55) continue
    }
    out[i * 3] = p[0]
    out[i * 3 + 1] = p[1]
    out[i * 3 + 2] = p[2]
    i++
  }
  return out
}

/** Ponto do perfil (centro do rosto) na altura y. */
function perfil(y: number): PontoRosto {
  return superficie(0, Math.asin(Math.max(-1, Math.min(1, y / 1.02))))
}

/** Alturas dos terços faciais: linha do cabelo, sobrancelha, base do nariz, queixo. */
const TERCOS = [0.62, 0.28, -0.2, -0.76]

/**
 * Guias dos terços faciais: horizontais que saem do perfil e uma vertical
 * à frente do rosto, como numa análise de harmonização.
 */
export function linhasPlanejamento(): PontoRosto[][] {
  const zGuia = 1.32
  const horizontais = TERCOS.map((y) => {
    const p = perfil(y)
    const n = 24
    return Array.from({ length: n + 1 }, (_, k): PontoRosto => [0, p[1], p[2] + 0.04 + ((zGuia - p[2] - 0.04) * k) / n])
  })
  const vertical = Array.from({ length: 41 }, (_, k): PontoRosto => [0, TERCOS[0] - ((TERCOS[0] - TERCOS[3]) * k) / 40, zGuia])
  return [vertical, ...horizontais]
}

/** Pontos de marcação no perfil (testa, nariz, lábios, queixo). */
export function marcacoes(): PontoRosto[] {
  return [0.28, -0.17, -0.39, -0.48, -0.76].map((y) => {
    const p = perfil(y)
    return [p[0], p[1], p[2] + 0.02]
  })
}
