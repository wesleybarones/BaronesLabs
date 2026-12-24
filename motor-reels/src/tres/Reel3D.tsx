import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Composition, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Center, Environment, Lightformer, RoundedBox, Text3D } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette, Noise } from "@react-three/postprocessing";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import fonteJson from "../../public/fonts3d/inter-black.json";

// ================= Identidade =================
const BG = "#0B0C11";
const CARD = "#131418";
const CYAN = "#00F0FF";
export const LIME = "#D4FF24";
const FONTE = staticFile("fonts3d/inter-black.json");
const FPS = 30;

// ================= Cenas =================
export const CENAS3D = [
  { id: "boa", dur: 84 },
  { id: "pequena", dur: 84 },
  { id: "mesma", dur: 102 },
  { id: "pior", dur: 60 },
];
const inicios = (() => {
  let t = 0;
  return CENAS3D.map((c) => {
    const a = t;
    t += c.dur;
    return a;
  });
})();
export const TOTAL3D = CENAS3D.reduce((a, c) => a + c.dur, 0);
const cena = (id: string) => {
  const i = CENAS3D.findIndex((c) => c.id === id);
  return { de: inicios[i], dur: CENAS3D[i].dur };
};

// ================= utilidades =================
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ez = (f: number, a: number, d: number, e = Easing.out(Easing.cubic)) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });
const mola = (f: number, a: number, damping = 12, stiffness = 120) => spring({ frame: f - a, fps: FPS, config: { damping, stiffness } });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// fontes carregadas antes de desenhar texturas de canvas
const useFontes = () => {
  const [ok, setOk] = React.useState(false);
  const [h] = React.useState(() => delayRender("fontes3d"));
  React.useEffect(() => {
    const faces = [
      new FontFace("Inter", `url(${staticFile("Inter-Black.otf")})`, { weight: "900" }),
      new FontFace("Inter", `url(${staticFile("Inter-Bold.otf")})`, { weight: "700" }),
    ];
    Promise.all(faces.map((f) => f.load())).then((l) => {
      l.forEach((f) => document.fonts.add(f));
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// ================= materiais =================
const MetalEscuro: React.FC<{ cor?: string; emis?: number; emisCor?: string }> = ({ cor = "#1B1E26", emis = 0, emisCor = CYAN }) => (
  <meshPhysicalMaterial color={cor} metalness={1} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} emissive={emisCor} emissiveIntensity={emis} envMapIntensity={1.4} />
);
const Neon: React.FC<{ cor?: string; i?: number }> = ({ cor = CYAN, i = 2.2 }) => (
  <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={i} toneMapped={false} />
);
export const Cinza: React.FC = () => <meshPhysicalMaterial color="#3A3E48" metalness={0.6} roughness={0.55} />;

// ================= peças 3D =================
type G = React.ComponentProps<"group">;
const glifos = (fonteJson as unknown as { glyphs: Record<string, { ha: number }>; resolution: number }).glyphs;
const larguraTexto = (txt: string, size: number) =>
  [...txt].reduce((a, ch) => a + (glifos[ch]?.ha ?? 600), 0) / 1000 * size - size * 0.03 * (txt.length - 1);
const Texto: React.FC<{ txt: string; size?: number; depth?: number; tipo?: "cyan" | "branco" | "cinza"; max?: number }> = ({ txt, size: size0 = 1, depth: d0 = 0.3, tipo = "cyan", max = 7.2 }) => {
  const w = larguraTexto(txt, size0);
  const k = w > max ? max / w : 1;
  const size = size0 * k;
  const depth = d0 * k;
  return (
  <Center>
    <Text3D font={FONTE} size={size} height={depth} curveSegments={10} bevelEnabled bevelThickness={size * 0.03} bevelSize={size * 0.022} bevelSegments={4} letterSpacing={-size * 0.03}>
      {txt}
      {tipo === "cyan" ? (
        <meshPhysicalMaterial color={CYAN} metalness={0.35} roughness={0.18} clearcoat={1} emissive={CYAN} emissiveIntensity={0.55} toneMapped={false} />
      ) : tipo === "branco" ? (
        <meshPhysicalMaterial color="#F2F4F7" metalness={0.25} roughness={0.22} clearcoat={1} emissive="#FFFFFF" emissiveIntensity={0.18} envMapIntensity={1.2} />
      ) : (
        <meshPhysicalMaterial color="#4A4E5A" metalness={0.7} roughness={0.45} />
      )}
    </Text3D>
  </Center>
  );
};

const estrelaGeo = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.43 : 1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 5 });
  g.center();
  return g;
})();
const Estrela: React.FC<{ acesa?: number } & G> = ({ acesa = 1, ...p }) => (
  <group {...p}>
    <mesh geometry={estrelaGeo}>
      <meshPhysicalMaterial color={acesa > 0.5 ? CYAN : "#3A3E48"} metalness={0.5} roughness={0.2} clearcoat={1} emissive={CYAN} emissiveIntensity={1.6 * acesa} toneMapped={acesa < 0.5} />
    </mesh>
  </group>
);

const _listra: Record<string, THREE.CanvasTexture> = {};
const listraTex = (cinza: boolean) => {
  const k = cinza ? "c" : "v";
  if (_listra[k]) return _listra[k];
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 64;
  const c = cv.getContext("2d")!;
  for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#F2F4F7" : cinza ? "#555B66" : CYAN; c.fillRect((i * 512) / 7, 0, 512 / 7 + 1, 64); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; _listra[k] = t; return t;
};
// lojinha 3D (ícone do negócio local)
const Loja: React.FC<{ apagada?: number } & G> = ({ apagada = 0, ...p }) => {
  const viva = 1 - apagada;
  const listras = 7;
  return (
    <group {...p}>
      {/* corpo */}
      <RoundedBox args={[2.6, 1.9, 1.6]} radius={0.12} position={[0, -0.35, 0]}>
        <meshPhysicalMaterial color={apagada > 0.5 ? "#2E323B" : "#20242D"} metalness={0.9} roughness={0.25} clearcoat={1} />
      </RoundedBox>
      {/* vitrine */}
      <RoundedBox args={[1.0, 0.85, 0.08]} radius={0.05} position={[-0.6, -0.25, 0.81]}>
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.4 * viva} toneMapped={false} transparent opacity={0.35 + 0.5 * viva} />
      </RoundedBox>
      {/* porta */}
      <RoundedBox args={[0.7, 1.25, 0.08]} radius={0.05} position={[0.65, -0.68, 0.81]}>
        <meshPhysicalMaterial color="#0E1016" metalness={1} roughness={0.2} emissive={CYAN} emissiveIntensity={0.25 * viva} />
      </RoundedBox>
      {/* toldo listrado */}
      <mesh position={[0, 0.62, 0.78]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[2.9, 0.7, 0.06]} />
        <meshStandardMaterial map={listraTex(apagada > 0.5)} emissive={apagada > 0.5 ? "#000" : CYAN} emissiveIntensity={0.25 * viva} emissiveMap={listraTex(apagada > 0.5)} />
      </mesh>
      {Array.from({ length: listras }).map((_, i) => (
        <mesh key={i} position={[-1.45 + (i + 0.5) * (2.9 / listras), 0.3, 0.98]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.9 / listras / 2, 2.9 / listras / 2, 0.06, 24, 1, false, Math.PI / 2, Math.PI]} />
          {i % 2 ? (
            <meshPhysicalMaterial color="#F2F4F7" roughness={0.3} />
          ) : (
            <meshStandardMaterial color={apagada > 0.5 ? "#555B66" : CYAN} emissive={CYAN} emissiveIntensity={1.1 * viva} toneMapped={false} />
          )}
        </mesh>
      ))}
      <RoundedBox args={[2.9, 0.22, 1.9]} radius={0.08} position={[0, 0.92, 0]}>
        <meshPhysicalMaterial color="#2A2E38" metalness={1} roughness={0.25} />
      </RoundedBox>
      {/* letreiro */}
      <RoundedBox args={[1.6, 0.36, 0.12]} radius={0.06} position={[0, 1.3, 0.3]}>
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2 * viva} toneMapped={false} />
      </RoundedBox>
    </group>
  );
};

// textura de canvas (texto nítido em superfícies 3D)
const useTextura = (w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void, deps: unknown[]) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d")!;
    desenhar(c);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

// celular 3D com tela
const Celular: React.FC<{ brilhoTela?: number; children?: React.ReactNode } & G> = ({ brilhoTela = 1, children, ...p }) => (
  <group {...p}>
    <RoundedBox args={[3.3, 6.7, 0.36]} radius={0.42} smoothness={6}>
      <meshPhysicalMaterial color="#14161C" metalness={1} roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.6} />
    </RoundedBox>
    <RoundedBox args={[3.05, 6.45, 0.02]} radius={0.32} position={[0, 0, 0.18]}>
      <meshStandardMaterial color="#05060A" emissive="#0F1A22" emissiveIntensity={brilhoTela} />
    </RoundedBox>
    {/* ilha */}
    <RoundedBox args={[0.9, 0.22, 0.02]} radius={0.1} position={[0, 2.95, 0.2]}>
      <meshStandardMaterial color="#000" />
    </RoundedBox>
    <group position={[0, 0, 0.21]}>{children}</group>
  </group>
);

// card "Sua Empresa" dentro do celular
const CardTela: React.FC<{ apagado?: number; nome?: string; sub?: string } & G> = ({ apagado = 0, nome = "Sua Empresa", sub = "", ...p }) => {
  const tex = useTextura(
    1024,
    300,
    (c) => {
      c.fillStyle = CARD;
      c.beginPath();
      c.roundRect(0, 0, 1024, 300, 60);
      c.fill();
      c.strokeStyle = apagado > 0.5 ? "#FFFFFF18" : CYAN + "88";
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = apagado > 0.5 ? "#2A2D35" : CYAN + "22";
      c.beginPath();
      c.roundRect(40, 50, 200, 200, 40);
      c.fill();
      c.fillStyle = "#F2F4F7";
      c.font = "900 78px Inter";
      c.fillText(nome, 280, 140);
      c.fillStyle = "#8A8F9C";
      c.font = "700 52px Inter";
      c.fillText(sub, 280, 220);
    },
    [apagado, nome, sub],
  );
  return (
    <group {...p}>
      <mesh>
        <planeGeometry args={[2.75, 0.8]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

// ================= câmera =================
type Chave = { f: number; pos: [number, number, number]; alvo: [number, number, number]; fov?: number };
const Camera: React.FC<{ chaves: Chave[]; tremor?: (f: number) => number }> = ({ chaves, tremor }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  let i = 0;
  while (i < chaves.length - 2 && f > chaves[i + 1].f) i++;
  const a = chaves[i];
  const b = chaves[i + 1];
  const t = interpolate(f, [a.f, b.f], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const tr = tremor ? tremor(f) : 0;
  camera.position.set(mix(a.pos[0], b.pos[0], t) + Math.sin(f * 2.1) * tr, mix(a.pos[1], b.pos[1], t) + Math.cos(f * 2.7) * tr, mix(a.pos[2], b.pos[2], t));
  camera.lookAt(mix(a.alvo[0], b.alvo[0], t), mix(a.alvo[1], b.alvo[1], t), mix(a.alvo[2], b.alvo[2], t));
  const fov = mix(a.fov ?? 40, b.fov ?? 40, t);
  if ((camera as THREE.PerspectiveCamera).fov !== fov) {
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

// ================= cenas 3D =================
// Cada cena ocupa uma "estação" no espaço; a câmera viaja entre elas.
// Quadro vertical: a ~16 unidades de distância cabem ~8 de largura.
type V3 = [number, number, number];
const EST: Record<string, V3> = {
  boa: [0, 0, 0],
  pequena: [0, 0, -34],
  mesma: [0, 0, -68],
  pior: [0, 0, -102],
};

const CenaBoa: React.FC<{ f: number }> = ({ f }) => {
  const t1 = mola(f, 0, 14);
  const t2 = mola(f, 6, 10, 140);
  return (
    <group position={EST.boa}>
      <group position={[0, 3.6, 0]} scale={t1} rotation={[0, (1 - t1) * -0.8, 0]}>
        <Texto txt="Sua empresa é" size={0.7} depth={0.2} tipo="branco" max={6.4} />
      </group>
      <group position={[0, 1.6, 0]} scale={0.2 + 0.8 * t2} rotation={[(1 - t2) * 1.2, -0.12 + Math.sin(f / 30) * 0.08, 0]}>
        <Texto txt="boa." size={2.2} depth={0.7} max={6.6} />
      </group>
      {[0, 1, 2, 3, 4].map((i) => {
        const e = mola(f, 24 + i * 5, 10, 160);
        return (
          <Estrela key={i} acesa={e} position={[(i - 2) * 1.25, -0.55 - Math.abs(i - 2) * 0.12, 0.3]} rotation={[0, (1 - e) * Math.PI * 2 + Math.sin(f / 12 + i) * 0.25, 0]} scale={0.5 * e} />
        );
      })}
      <Loja position={[0, -3.5, -0.4]} rotation={[0.22, -0.55 + f * 0.006, 0]} scale={0.95 * mola(f, 34, 14)} />
    </group>
  );
};

const CenaPequena: React.FC<{ f: number }> = ({ f }) => {
  const enc = ez(f, 16, 26, Easing.inOut(Easing.cubic));
  const tela = 1 - ez(f, 40, 20);
  const txt = mola(f, 46, 12, 140);
  return (
    <group position={EST.pequena}>
      <group position={[0, 4.6, 0.6]} scale={mola(f, 4, 14)}>
        <Texto txt="Mas no celular," size={0.6} depth={0.16} tipo="branco" max={6} />
      </group>
      <Celular position={[0, 0.2, 0]} scale={0.88} rotation={[0.06, -0.28 + f * 0.0025, 0.02]} brilhoTela={tela}>
        <CardTela position={[0, 1.7, 0.02]} apagado={enc > 0.6 ? 1 : 0} sub={enc > 0.6 ? "parece fechada" : ""} />
        <Loja position={[mix(0, -0.96, enc), mix(-0.6, 1.7, enc), 0.4]} scale={mix(1.0, 0.15, enc)} apagada={ez(f, 38, 14)} rotation={[0, mix(0.5, 0, enc), 0]} />
        {[0, 1, 2, 3, 4].map((i) => {
          const cai = ez(f, 30 + i * 3, 30, Easing.in(Easing.quad));
          return <Estrela key={i} acesa={1 - ez(f, 26 + i * 3, 8)} position={[-0.45 + i * 0.27, 1.5 - cai * 7, 0.12 + cai * 1.8]} rotation={[cai * 6, cai * 4, i]} scale={0.1} />;
        })}
      </Celular>
      <group position={[0, -3.45, 1.4]} scale={txt} rotation={[(1 - txt) * -1, 0, 0]}>
        <Texto txt="parece" size={0.75} depth={0.22} tipo="branco" max={6} />
      </group>
      <group position={[0, -4.85, 1.4]} scale={txt} rotation={[(1 - txt) * -1, 0, 0]}>
        <Texto txt="pequena." size={1.05} depth={0.32} max={6.4} />
      </group>
    </group>
  );
};

const CenaMesma: React.FC<{ f: number }> = ({ f }) => {
  const L = mola(f, 4, 13);
  const R = mola(f, 30, 13);
  return (
    <group position={EST.mesma}>
      <group position={[0, 4.4, 0]} scale={mola(f, 0, 14)}>
        <Texto txt="A mesma empresa" size={0.6} depth={0.18} tipo="branco" max={6.4} />
      </group>
      {/* vida real (em cima) */}
      <group position={[-0.6, 1.4, 0]} scale={L * 0.78} rotation={[0.05, 0.4, 0]}>
        <Loja position={[0, 0.5, 0]} rotation={[0.1, Math.sin(f / 25) * 0.15, 0]} />
        <mesh position={[0, -1.85, 0]}>
          <cylinderGeometry args={[1.9, 2.1, 0.35, 64]} />
          <MetalEscuro emis={0.15} />
        </mesh>
        <mesh position={[0, -1.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.85, 1.95, 64]} />
          <Neon i={3} />
        </mesh>
      </group>
      <group position={[2.35, 2.2, 0.5]} scale={L}>
        <Texto txt="Na vida real" size={0.34} depth={0.08} max={2.6} />
      </group>
      {/* no celular (embaixo) */}
      <group position={[0.9, -2.6, 0.4]} scale={R} rotation={[0.05, -0.35 + (1 - R) * -1.2, 0]}>
        <Celular scale={0.42} brilhoTela={0.25}>
          <Loja position={[0, 0.6, 0.3]} scale={0.55} apagada={1} />
          <CardTela position={[0, -1.6, 0.02]} apagado={1} sub="Último post: 3 meses" />
        </Celular>
      </group>
      <group position={[-1.95, -2.4, 0.6]} scale={R}>
        <Texto txt="No celular" size={0.34} depth={0.08} tipo="branco" max={2.6} />
      </group>
    </group>
  );
};

const CenaPior: React.FC<{ f: number }> = ({ f }) => {
  const a = mola(f, 0, 12, 160);
  const b = mola(f, 8, 9, 180);
  return (
    <group position={EST.pior}>
      <group position={[0, 2.0, 0]} scale={a}>
        <Texto txt="E o" size={1.0} depth={0.3} tipo="branco" />
      </group>
      <group position={[0, -0.4, 0]} scale={0.3 + 0.7 * b} rotation={[0, (1 - b) * 2.5 + Math.sin(f / 14) * 0.1, (1 - b) * 0.4]}>
        <Texto txt="pior?" size={2.2} depth={0.8} max={6.6} />
      </group>
    </group>
  );
};

// partículas de poeira luminosa (profundidade)
const Poeira: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const n = 900;
    const p = new Float32Array(n * 3);
    let s = 3;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (r() - 0.5) * 30;
      p[i * 3 + 1] = (r() - 0.5) * 30;
      p[i * 3 + 2] = 10 - r() * 150;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geo} rotation={[0, 0, f * 0.0015]}>
      <pointsMaterial size={0.05} color={CYAN} transparent opacity={0.55} sizeAttenuation toneMapped={false} />
    </points>
  );
};

// grade de circuito no chão, quase imperceptível
const Chao: React.FC = () => (
  <gridHelper args={[200, 100, "#0E2A30", "#0E1A1F"]} position={[0, -7, -60]} />
);

const Mundo: React.FC = () => {
  const f = useCurrentFrame();
  const lf = (id: string) => f - cena(id).de;
  const vis = (id: string, margem = 20) => {
    const c = cena(id);
    return f >= c.de - margem && f < c.de + c.dur + margem;
  };
  const z = (id: string) => EST[id][2];
  const B = cena("boa").de, P = cena("pequena").de, M = cena("mesma").de, R = cena("pior").de;
  const chaves: Chave[] = [
    { f: B, pos: [1.2, -0.8, 19], alvo: [0, 0.4, z("boa")], fov: 46 },
    { f: B + 72, pos: [-0.8, 0.3, 16.5], alvo: [0, 0.3, z("boa")], fov: 46 },
    { f: P + 4, pos: [0.8, 0.5, z("pequena") + 17], alvo: [0, 0.1, z("pequena")], fov: 46 },
    { f: P + 78, pos: [-0.8, 0.2, z("pequena") + 15.5], alvo: [0, 0.1, z("pequena")], fov: 46 },
    { f: M + 4, pos: [-2.5, 1.0, z("mesma") + 16.5], alvo: [0, 0.6, z("mesma")], fov: 46 },
    { f: M + 96, pos: [2.2, 0.6, z("mesma") + 15.5], alvo: [0, 0.4, z("mesma")], fov: 46 },
    { f: R + 4, pos: [0, 0, z("pior") + 13], alvo: [0, 0.6, z("pior")], fov: 46 },
    { f: R + 60, pos: [0, 0.3, z("pior") + 14.5], alvo: [0, 0.6, z("pior")], fov: 46 },
  ];
  const tremor = (fr: number) => (fr >= R + 8 && fr < R + 20 ? 0.18 * (1 - (fr - R - 8) / 12) : 0);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 20, 40]} />
      <Camera chaves={chaves} tremor={tremor} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 6, -4]} scale={[12, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={5} position={[-6, 0, 3]} scale={[2, 10, 1]} color={CYAN} />
        <Lightformer form="rect" intensity={2} position={[6, -1, 3]} scale={[2, 8, 1]} color="#8FF8FF" />
        <Lightformer form="ring" intensity={2.5} position={[3, 4, 6]} scale={2.5} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.12} />
      <directionalLight position={[4, 6, 8]} intensity={1.2} />
      <Poeira />
      <Chao />
      {vis("boa") && <CenaBoa f={lf("boa")} />}
      {vis("pequena") && <CenaPequena f={lf("pequena")} />}
      {vis("mesma") && <CenaMesma f={lf("mesma")} />}
      {vis("pior") && <CenaPior f={lf("pior")} />}
      <EffectComposer multisampling={4}>
        <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.2} mipmapBlur />
        <Noise opacity={0.025} />
        <Vignette darkness={0.65} offset={0.25} />
      </EffectComposer>
    </>
  );
};

// ================= som =================
const S: React.FC<{ s: string; em: number; v?: number }> = ({ s, em, v = 0.5 }) => (
  <Sequence from={em} layout="none">
    <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
  </Sequence>
);
const Sons: React.FC = () => {
  const B = cena("boa").de, P = cena("pequena").de, M = cena("mesma").de, R = cena("pior").de;
  return (
    <>
      <S s="riser" em={0} v={0.15} />
      <S s="impact" em={B + 6} v={0.55} />
      {[0, 1, 2, 3, 4].map((i) => (
        <S key={i} s="estrela" em={B + 24 + i * 5} v={0.32} />
      ))}
      <S s="pop" em={B + 34} v={0.3} />
      <S s="whoosh" em={P - 6} v={0.45} />
      <S s="swipe" em={P + 18} v={0.3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <S key={`c${i}`} s="tick" em={P + 30 + i * 3} v={0.2} />
      ))}
      <S s="erro" em={P + 40} v={0.35} />
      <S s="glint" em={P + 46} v={0.3} />
      <S s="whoosh" em={M - 6} v={0.45} />
      <S s="shimmer" em={M + 4} v={0.25} />
      <S s="glitch" em={M + 32} v={0.3} />
      <S s="whoosh" em={R - 6} v={0.45} />
      <S s="impact" em={R + 8} v={0.6} />
    </>
  );
};

// ================= composição =================
const Logo: React.FC = () => (
  <img src={staticFile("barones-labs-logo-transparente.png")} style={{ position: "absolute", top: 130, left: (1080 - 210) / 2, width: 210, opacity: 0.85 }} />
);

export const Reel3DVideo: React.FC = () => {
  const ok = useFontes();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: BG }}>
      {ok && (
        <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 15], fov: 44, near: 0.1, far: 200 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }} dpr={1}>
          <Mundo />
        </ThreeCanvas>
      )}
      <Logo />
      <Sons />
    </AbsoluteFill>
  );
};

export const Reel3DComp: React.FC = () => (
  <Composition id="Reel3D" component={Reel3DVideo} durationInFrames={TOTAL3D} fps={FPS} width={1080} height={1920} />
);
