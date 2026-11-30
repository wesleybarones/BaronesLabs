import * as THREE from 'three'
import { gerarRosto, linhasPlanejamento, marcacoes } from './faceGeometry'

export type Opcoes = {
  /** quantidade de partículas */
  quantidade: number
  /** sem animação: desenha o rosto já formado e para */
  estatico: boolean
  /** posição horizontal do rosto na tela (-1 esquerda … 1 direita) */
  deslocamentoX: number
  /** deslocamento vertical do rosto (unidades da cena) */
  deslocamentoY: number
  /** escala do rosto */
  escala: number
}

export type Controle = {
  /** inicia a formação (depois da abertura) */
  formar: () => void
  /** 0 = rosto inteiro, 1 = totalmente desfeito (rolagem) */
  dispersar: (v: number) => void
  pausar: (p: boolean) => void
  destruir: () => void
}

const vert = /* glsl */ `
  attribute vec3 aInicio;
  attribute float aRand;
  uniform float uForma;
  uniform float uDispersa;
  uniform float uTempo;
  uniform float uTamanho;
  uniform float uPixel;
  varying float vBrilho;
  varying float vAlfa;

  float suave(float t) { return t * t * (3.0 - 2.0 * t); }

  void main() {
    // cada partícula chega num momento um pouco diferente
    float atraso = aRand * 0.45;
    float t = suave(clamp((uForma - atraso) / (1.0 - 0.45), 0.0, 1.0));
    vec3 p = mix(aInicio, position, t);

    // respiração sutil
    float fase = uTempo * (0.6 + aRand) + aRand * 40.0;
    p += vec3(sin(fase), cos(fase * 1.3), sin(fase * 0.7)) * 0.006 * t;

    // dispersão ao rolar: sobe e se espalha como poeira
    float d = uDispersa * (0.6 + aRand);
    p += vec3((aRand - 0.5) * 2.4, 1.8 + aRand * 1.6, (fract(aRand * 7.3) - 0.5) * 2.0) * d;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uTamanho * uPixel * (0.55 + aRand * 0.9) * (3.2 / -mv.z);

    // pontos voltados para a câmera brilham mais (dá volume ao rosto)
    vec3 n = normalize(normalMatrix * normalize(position * vec3(1.0, 0.8, 1.0)));
    float borda = pow(1.0 - abs(n.z), 2.0);
    vBrilho = 0.35 + 0.35 * max(0.0, n.z) + 0.9 * borda + 0.2 * sin(fase * 1.7);
    vAlfa = (0.5 + 0.5 * t) * (1.0 - smoothstep(0.55, 1.0, uDispersa));
  }
`

const frag = /* glsl */ `
  uniform vec3 uCor;
  uniform vec3 uCorClara;
  varying float vBrilho;
  varying float vAlfa;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r);
    vec3 cor = mix(uCor, uCorClara, clamp(vBrilho - 0.6, 0.0, 1.0));
    gl_FragColor = vec4(cor, a * vAlfa * clamp(vBrilho, 0.25, 1.0));
  }
`

export function criarRosto(canvas: HTMLCanvasElement, opcoes: Opcoes): Controle {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' })
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  renderer.setPixelRatio(dpr)

  const cena = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
  camera.position.set(0, 0, 7.4)

  const grupo = new THREE.Group()
  grupo.rotation.set(0.06, -0.95, 0)
  cena.add(grupo)

  // partículas do rosto
  const n = opcoes.quantidade
  const alvo = gerarRosto(n)
  const inicio = new Float32Array(n * 3)
  const aleat = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const r = 2.2 + Math.random() * 3.2
    const a = Math.random() * Math.PI * 2
    const b = Math.acos(Math.random() * 2 - 1)
    inicio[i * 3] = Math.sin(b) * Math.cos(a) * r
    inicio[i * 3 + 1] = Math.cos(b) * r * 0.8 - 0.6
    inicio[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r
    aleat[i] = Math.random()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(alvo, 3))
  geo.setAttribute('aInicio', new THREE.BufferAttribute(inicio, 3))
  geo.setAttribute('aRand', new THREE.BufferAttribute(aleat, 1))

  const uniforms = {
    uForma: { value: opcoes.estatico ? 1 : 0 },
    uDispersa: { value: 0 },
    uTempo: { value: 0 },
    uTamanho: { value: 5.5 },
    uPixel: { value: dpr },
    uCor: { value: new THREE.Color('#CBA66A') },
    uCorClara: { value: new THREE.Color('#F4E3BF') },
  }
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  grupo.add(new THREE.Points(geo, mat))

  // linhas de planejamento + pontos de marcação
  const matLinha = new THREE.LineBasicMaterial({ color: '#E2CC9F', transparent: true, opacity: 0, depthWrite: false })
  const linhas = linhasPlanejamento().map((pts) => {
    const gl = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)))
    gl.setDrawRange(0, 0)
    const l = new THREE.Line(gl, matLinha)
    grupo.add(l)
    return { l, total: pts.length }
  })
  const geoMarca = new THREE.BufferGeometry().setFromPoints(marcacoes().map((p) => new THREE.Vector3(...p)))
  const matMarca = new THREE.PointsMaterial({
    color: '#FFF4DA',
    size: 5 * dpr,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  grupo.add(new THREE.Points(geoMarca, matMarca))

  // tamanho e enquadramento
  const ajustar = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // posiciona o rosto horizontalmente na tela
    const meiaLargura = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect
    grupo.position.x = opcoes.deslocamentoX * meiaLargura
    grupo.position.y = opcoes.deslocamentoY
    grupo.scale.setScalar(opcoes.escala)
  }
  const ro = new ResizeObserver(ajustar)
  ro.observe(canvas)
  ajustar()

  // interação: o rosto acompanha o ponteiro
  const mira = { x: 0, y: 0 }
  const aoMover = (e: PointerEvent) => {
    mira.x = (e.clientX / window.innerWidth - 0.5) * 2
    mira.y = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', aoMover, { passive: true })

  let formando = opcoes.estatico
  let inicioForma = 0
  let pausado = false
  let raf = 0
  let ultimo = performance.now()
  const relogio = { t: 0 }

  const quadro = (agora: number) => {
    const dt = Math.min(0.05, (agora - ultimo) / 1000)
    ultimo = agora
    relogio.t += dt
    uniforms.uTempo.value = relogio.t

    if (formando && !opcoes.estatico) {
      const p = Math.min(1, (agora - inicioForma) / 2600)
      uniforms.uForma.value = p
    }
    const f = uniforms.uForma.value
    // linhas aparecem depois que o rosto se forma
    const pl = Math.min(1, Math.max(0, (f - 0.85) / 0.15)) * (1 - uniforms.uDispersa.value * 2)
    const desenho = opcoes.estatico ? 1 : Math.min(1, Math.max(0, (relogio.t - inicioLinhas()) / 1.6))
    matLinha.opacity = 0.55 * Math.max(0, pl)
    matMarca.opacity = 0.9 * Math.max(0, pl) * desenho
    for (const { l, total } of linhas) l.geometry.setDrawRange(0, Math.floor(total * desenho * Math.max(0, Math.sign(pl))))

    // rotação suave em direção ao ponteiro + balanço lento
    const balanco = Math.sin(relogio.t * 0.25) * 0.08
    grupo.rotation.y += (-0.95 + balanco + mira.x * 0.28 - grupo.rotation.y) * 0.04
    grupo.rotation.x += (0.06 + mira.y * 0.12 - grupo.rotation.x) * 0.04

    renderer.render(cena, camera)
    if (!opcoes.estatico && !pausado) raf = requestAnimationFrame(quadro)
  }

  let tLinhas = Infinity
  const inicioLinhas = () => {
    if (tLinhas === Infinity && uniforms.uForma.value >= 1) tLinhas = relogio.t
    return tLinhas
  }

  if (opcoes.estatico) {
    tLinhas = 0
    requestAnimationFrame(quadro)
  } else {
    raf = requestAnimationFrame(quadro)
  }

  return {
    formar() {
      if (formando) return
      formando = true
      inicioForma = performance.now()
    },
    dispersar(v) {
      uniforms.uDispersa.value = v
      if (opcoes.estatico) requestAnimationFrame(quadro)
    },
    pausar(p) {
      if (opcoes.estatico || p === pausado) return
      pausado = p
      cancelAnimationFrame(raf)
      if (!p) {
        ultimo = performance.now()
        raf = requestAnimationFrame(quadro)
      }
    },
    destruir() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', aoMover)
      geo.dispose()
      mat.dispose()
      matLinha.dispose()
      matMarca.dispose()
      geoMarca.dispose()
      linhas.forEach(({ l }) => l.geometry.dispose())
      renderer.dispose()
    },
  }
}
