import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { Environment, Lightformer, Text3D, RoundedBox } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

const CYAN = "#00F0FF";
const estrelaShape = () => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.42 : 1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  return s;
};

const Cena: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const geo = useMemo(() => new THREE.ExtrudeGeometry(estrelaShape(), { depth: 0.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4 }), []);
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  return (
    <>
      <color attach="background" args={["#0B0C11"]} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 5, -5]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={6} position={[-5, 0, 2]} scale={[2, 8, 1]} color={CYAN} />
        <Lightformer form="ring" intensity={3} position={[4, 2, 4]} scale={3} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 4]} intensity={20} color={CYAN} />
      <group rotation={[0.15, -0.35 + f * 0.01, 0]} position={[0, 1.2, 0]} scale={s}>
        <Text3D font={staticFile("fonts3d/inter-black.json")} size={1.4} height={0.45} bevelEnabled bevelThickness={0.05} bevelSize={0.035} bevelSegments={5} curveSegments={8}>
          boa.
          <meshPhysicalMaterial color={CYAN} metalness={0.6} roughness={0.15} clearcoat={1} emissive={CYAN} emissiveIntensity={0.25} />
        </Text3D>
      </group>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} geometry={geo} position={[-2.4 + i * 1.2, -1.6, 0]} rotation={[0.2, f * 0.05 + i, 0]} scale={0.45}>
          <meshPhysicalMaterial color={CYAN} metalness={0.8} roughness={0.2} clearcoat={1} emissive={CYAN} emissiveIntensity={0.6} />
        </mesh>
      ))}
      <RoundedBox args={[6.4, 1.6, 0.25]} radius={0.2} position={[0, -3.6, -0.5]} rotation={[-0.25, 0, 0]}>
        <meshPhysicalMaterial color="#131418" metalness={0.3} roughness={0.35} clearcoat={1} />
      </RoundedBox>
      <EffectComposer>
        <Bloom intensity={1.1} luminanceThreshold={0.35} mipmapBlur />
        <Vignette darkness={0.6} offset={0.3} />
      </EffectComposer>
    </>
  );
};

const Teste: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0B0C11" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 11], fov: 42 }} gl={{ antialias: true }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Teste3DComp = () => <Composition id="Teste3D" component={Teste} durationInFrames={60} fps={30} width={1080} height={1920} />;
