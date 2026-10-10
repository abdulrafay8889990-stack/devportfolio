"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { enableFastUnmount } from "./webgl";
import * as THREE from "three";

/** Mutable state shared with the DOM (GSAP writes, the render loop reads). No React re-renders. */
export type HeroSceneState = {
  intro: number; // 0 → 1 : object scales 0.88 → 1
  ribbon: number; // 0 → 1 : ribbon draws around the object
  scroll: number; // 0 → 1 : hero scroll progress
  px: number; // pointer -1..1
  py: number;
};

type Props = {
  state: MutableRefObject<HeroSceneState>;
  lite: boolean;
  reduce: boolean;
  active: boolean;
  onReady?: () => void;
};

const KEYWORDS = ["React", "Node.js", "TypeScript", ".NET", "MongoDB", "MySQL", "APIs", "GSAP"];

function useRibbonTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 112;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, "#3f2b60");
    grad.addColorStop(0.3, "#562868");
    grad.addColorStop(0.55, "#91539c");
    grad.addColorStop(0.8, "#ad8fc1");
    grad.addColorStop(1, "#3f2b60");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Soft inner light along the band
    const sheen = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sheen.addColorStop(0, "rgba(255,255,255,0.28)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0.0)");
    sheen.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "600 44px Geist, 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    const slot = canvas.width / KEYWORDS.length;
    KEYWORDS.forEach((word, i) => {
      const x = i * slot + 36;
      ctx.fillText(word, x, canvas.height / 2 + 2);
      ctx.beginPath();
      ctx.arc(i * slot + slot - 22, canvas.height / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function Ribbon({ state, lite, reduce }: Omit<Props, "active" | "onReady">) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const texture = useRibbonTexture();
  const segments = lite ? 96 : 144;

  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(2.05, 2.05, 0.3, segments, 1, true);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const theta = Math.atan2(v.z, v.x);
      // Gentle folded wave so the band reads as a ribbon rather than a ring.
      v.y += Math.sin(theta * 2) * 0.22 + Math.cos(theta * 3) * 0.06;
      const r = 2.05 + Math.sin(theta * 2 + 0.6) * 0.12;
      v.x = Math.cos(theta) * r;
      v.z = Math.sin(theta) * r;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [segments]);

  useEffect(() => () => {
    geometry.dispose();
    texture.dispose();
  }, [geometry, texture]);

  useFrame((_, delta) => {
    const s = state.current;
    const total = geometry.index!.count;
    const drawn = Math.floor((total / 6) * THREE.MathUtils.clamp(s.ribbon, 0, 1)) * 6;
    geometry.setDrawRange(0, drawn);
    if (!reduce) texture.offset.x -= delta * 0.012;
    const g = group.current;
    if (g) {
      const targetX = 1.18 + s.scroll * 0.55 + s.py * 0.08;
      const targetZ = 0.32 - s.scroll * 0.35 + s.px * 0.08;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, delta);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetZ, 3, delta);
      if (!reduce) g.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={group} rotation={[1.18, 0, 0.32]}>
      <mesh ref={mesh} geometry={geometry} renderOrder={2}>
        <meshStandardMaterial
          map={texture}
          side={THREE.DoubleSide}
          metalness={0.25}
          roughness={0.35}
          emissive={"#562868"}
          emissiveIntensity={0.35}
          emissiveMap={texture}
          transparent
          opacity={0.96}
        />
      </mesh>
    </group>
  );
}

function Brackets({ state, lite, reduce }: Omit<Props, "active" | "onReady">) {
  const group = useRef<THREE.Group>(null);
  const a = THREE.MathUtils.degToRad(42);
  const L = 1.45;
  const t = 0.44;
  const half = L / 2;
  const vx = 1.62;
  const arm = (side: -1 | 1, up: -1 | 1): [number, number, number] => [
    side * (vx - Math.cos(a) * half),
    up * Math.sin(a) * half,
    0,
  ];

  // MeshStandardMaterial everywhere: it compiles several times faster than MeshPhysicalMaterial
  // (shader compilation was the main cost when the hero mounts) and reads almost identically here.
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: "#140e19", metalness: 1, roughness: 0.14, envMapIntensity: 1.7 }), []);
  const glass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6a3a86",
        metalness: 0.45,
        roughness: lite ? 0.22 : 0.14,
        envMapIntensity: 1.6,
        emissive: new THREE.Color("#2a1139"),
        emissiveIntensity: 0.35,
      }),
    [lite],
  );
  const lavender = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cdb6df",
        metalness: 0.15,
        roughness: lite ? 0.2 : 0.12,
        envMapIntensity: 1.5,
        emissive: new THREE.Color("#3f2b60"),
        emissiveIntensity: 0.25,
      }),
    [lite],
  );
  const node = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ad8fc1", emissive: "#ad8fc1", emissiveIntensity: 1.1, roughness: 0.3 }),
    [],
  );

  useEffect(
    () => () => {
      [chrome, glass, lavender, node].forEach((m) => m.dispose());
    },
    [chrome, glass, lavender, node],
  );

  useFrame((frame, delta) => {
    const g = group.current;
    if (!g) return;
    const s = state.current;
    const time = frame.clock.elapsedTime;
    const sway = reduce ? 0 : Math.sin(time * 0.16) * 0.28;
    const bob = reduce ? 0 : Math.sin(time * 0.45) * 0.05;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -0.32 + sway + s.px * 0.22 + s.scroll * 0.35, 2.4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.08 - s.py * 0.14 - s.scroll * 0.12, 2.4, delta);
    g.position.y = bob;
    const scale = 0.88 + 0.12 * THREE.MathUtils.clamp(s.intro, 0, 1);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale, 6, delta));
    g.visible = s.intro > 0.001;
  });

  const r = 0.12;
  const seg = lite ? 2 : 4;
  return (
    <group ref={group} scale={0.88}>
      {/* "<" — black chrome */}
      <group position={[0, 0, -0.12]}>
        <RoundedBox args={[L, t, t]} radius={r} smoothness={seg} position={arm(-1, 1)} rotation={[0, 0, a]} material={chrome} />
        <RoundedBox args={[L, t, t]} radius={r} smoothness={seg} position={arm(-1, -1)} rotation={[0, 0, -a]} material={chrome} />
        <mesh position={[-vx + 0.02, 0, 0]} material={node}>
          <sphereGeometry args={[0.13, 24, 24]} />
        </mesh>
      </group>
      {/* "/" — lavender glass, pushed forward so the forms interlock in depth */}
      <RoundedBox args={[0.38, 2.75, 0.38]} radius={0.12} smoothness={seg} position={[0.02, 0, 0.32]} rotation={[0, 0, -0.38]} material={lavender} />
      {/* ">" — dark purple glass */}
      <group position={[0, 0, 0.1]}>
        <RoundedBox args={[L, t, t]} radius={r} smoothness={seg} position={arm(1, 1)} rotation={[0, 0, -a]} material={glass} />
        <RoundedBox args={[L, t, t]} radius={r} smoothness={seg} position={arm(1, -1)} rotation={[0, 0, a]} material={glass} />
        <mesh position={[vx - 0.02, 0, 0]} material={node}>
          <sphereGeometry args={[0.13, 24, 24]} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroScene({ state, lite, reduce, active, onReady }: Props) {
  // Starts sharp, then drops resolution automatically if the device can't hold the frame rate.
  const [dpr, setDpr] = useState(lite ? 1 : 1.5);
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, lite ? 9.6 : 7.9], fov: 34 }}
      frameloop={active ? "always" : "never"}
      onCreated={({ gl }) => {
        enableFastUnmount(gl);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(lite ? 1.25 : 1.5)} flipflops={2} onFallback={() => setDpr(1)} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[2, 4, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-4, 1, -2]} intensity={14} color="#91539c" distance={12} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[9, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[5, 1, 2]} rotation-y={-Math.PI / 2.4} scale={[4, 4, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#ad8fc1" position={[-5, 0.5, -1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2} color="#91539c" position={[0, -3, -4]} scale={4} />
      </Environment>
      <Brackets state={state} lite={lite} reduce={reduce} />
      <Ribbon state={state} lite={lite} reduce={reduce} />
    </Canvas>
  );
}
