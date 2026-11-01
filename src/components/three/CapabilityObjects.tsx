"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { enableFastUnmount } from "./webgl";

export type CapabilityKind = "frontend" | "backend" | "fullstack" | "api" | "database" | "commerce" | "cms" | "responsive" | "ai";

function useMaterials(onDark: boolean) {
  return useMemo(
    () => ({
      primary: new THREE.MeshPhysicalMaterial({
        color: onDark ? "#a1a1aa" : "#242428",
        metalness: onDark ? 0.15 : 0.35,
        roughness: onDark ? 0.22 : 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.4,
      }),
      accent: new THREE.MeshPhysicalMaterial({
        color: onDark ? "#e4e4e7" : "#52525b",
        metalness: 0.2,
        roughness: 0.15,
        clearcoat: 1,
        envMapIntensity: 1.3,
      }),
      soft: new THREE.MeshPhysicalMaterial({
        color: onDark ? "#333338" : "#e4e4e7",
        metalness: 0.1,
        roughness: 0.3,
        clearcoat: 0.6,
        envMapIntensity: 1.1,
      }),
      glow: new THREE.MeshStandardMaterial({ color: "#a1a1aa", emissive: "#a1a1aa", emissiveIntensity: 1.4 }),
    }),
    [onDark],
  );
}

function Shape({ kind, onDark }: { kind: CapabilityKind; onDark: boolean }) {
  const m = useMaterials(onDark);
  useEffect(() => () => Object.values(m).forEach((mat) => mat.dispose()), [m]);
  switch (kind) {
    case "frontend": // layered interface panes
      return (
        <group rotation={[0.35, -0.5, 0]}>
          <RoundedBox args={[1.9, 1.25, 0.08]} radius={0.06} position={[-0.25, 0.2, -0.35]} material={m.soft} />
          <RoundedBox args={[1.9, 1.25, 0.08]} radius={0.06} position={[0, 0, 0]} material={m.primary} />
          <RoundedBox args={[1.0, 0.16, 0.1]} radius={0.05} position={[-0.3, 0.35, 0.08]} material={m.accent} />
          <RoundedBox args={[0.7, 0.5, 0.1]} radius={0.05} position={[0.45, -0.2, 0.08]} material={m.accent} />
          <RoundedBox args={[1.9, 1.25, 0.08]} radius={0.06} position={[0.25, -0.2, 0.4]} material={m.soft} scale={[0.55, 0.55, 1]} />
        </group>
      );
    case "backend": // server stack
      return (
        <group rotation={[0.4, -0.6, 0]}>
          {[0.55, 0, -0.55].map((y, i) => (
            <group key={y} position={[0, y, 0]}>
              <RoundedBox args={[1.7, 0.42, 1.1]} radius={0.08} material={i === 1 ? m.soft : m.primary} />
              <mesh position={[0.62, 0, 0.56]} material={m.glow}>
                <sphereGeometry args={[0.05, 16, 16]} />
              </mesh>
              <RoundedBox args={[0.6, 0.06, 0.02]} radius={0.02} position={[-0.35, 0, 0.56]} material={m.accent} />
            </group>
          ))}
        </group>
      );
    case "fullstack": // two linked rings — front + back
      return (
        <group rotation={[0.5, 0.3, 0]}>
          <mesh position={[-0.42, 0, 0]} material={m.primary}>
            <torusGeometry args={[0.7, 0.16, 24, 64]} />
          </mesh>
          <mesh position={[0.42, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.accent}>
            <torusGeometry args={[0.7, 0.16, 24, 64]} />
          </mesh>
        </group>
      );
    case "api": // connected endpoint nodes
      return (
        <group rotation={[0.3, 0.4, 0]}>
          <mesh material={m.primary}>
            <sphereGeometry args={[0.42, 32, 32]} />
          </mesh>
          {[
            [1.05, 0.5, 0],
            [-1.0, 0.45, 0.2],
            [0.1, -0.95, 0.3],
          ].map((p, i) => {
            const v = new THREE.Vector3(...(p as [number, number, number]));
            const len = v.length();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
            return (
              <group key={i}>
                <mesh position={v.clone().multiplyScalar(0.5)} quaternion={q} material={m.soft}>
                  <cylinderGeometry args={[0.05, 0.05, len, 12]} />
                </mesh>
                <mesh position={v} material={m.accent}>
                  <sphereGeometry args={[0.22, 24, 24]} />
                </mesh>
              </group>
            );
          })}
        </group>
      );
    case "ai": // faceted model core with orbiting signal nodes
      return (
        <group rotation={[0.35, 0.45, 0]}>
          <mesh material={m.primary}>
            <icosahedronGeometry args={[0.62, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0, 0]} material={m.soft}>
            <torusGeometry args={[1.05, 0.035, 12, 96]} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
            <mesh key={a} position={[Math.cos(a) * 1.05, Math.sin(a) * 1.05 * Math.cos(Math.PI / 2.4), Math.sin(a) * 1.05 * Math.sin(Math.PI / 2.4)]} material={m.accent}>
              <sphereGeometry args={[0.15, 24, 24]} />
            </mesh>
          ))}
        </group>
      );
    case "database": // stacked discs
      return (
        <group rotation={[0.45, 0, 0]}>
          {[0.5, 0, -0.5].map((y, i) => (
            <mesh key={y} position={[0, y, 0]} material={i === 0 ? m.accent : m.primary}>
              <cylinderGeometry args={[0.85, 0.85, 0.38, 48]} />
            </mesh>
          ))}
        </group>
      );
    case "commerce": // shopping bag
      return (
        <group rotation={[0.2, -0.5, 0]}>
          <RoundedBox args={[1.4, 1.35, 0.7]} radius={0.1} position={[0, -0.2, 0]} material={m.primary} />
          <mesh position={[0, 0.5, 0]} material={m.accent}>
            <torusGeometry args={[0.38, 0.07, 16, 48, Math.PI]} />
          </mesh>
          <RoundedBox args={[0.5, 0.5, 0.05]} radius={0.04} position={[0, -0.15, 0.36]} material={m.soft} />
        </group>
      );
    case "cms": // modular content blocks
      return (
        <group rotation={[0.6, -0.6, 0]}>
          {[
            [-0.45, -0.45, 0.3, m.primary],
            [0.45, -0.45, 0.6, m.accent],
            [-0.45, 0.45, 0.5, m.soft],
            [0.45, 0.45, 0.25, m.primary],
          ].map(([x, z, h, mat], i) => (
            <RoundedBox key={i} args={[0.8, h as number, 0.8]} radius={0.08} position={[x as number, (h as number) / 2 - 0.3, z as number]} material={mat as THREE.Material} />
          ))}
        </group>
      );
    case "responsive": // device trio
      return (
        <group rotation={[0.15, -0.35, 0]}>
          <RoundedBox args={[1.7, 1.1, 0.08]} radius={0.06} position={[-0.25, 0.15, -0.2]} material={m.primary} />
          <RoundedBox args={[0.85, 1.15, 0.08]} radius={0.06} position={[0.6, -0.15, 0.15]} material={m.soft} />
          <RoundedBox args={[0.42, 0.85, 0.09]} radius={0.06} position={[1.05, -0.35, 0.45]} material={m.accent} />
        </group>
      );
  }
}

function Spinner({ hovered, reduce, children }: { hovered: RefObject<boolean>; reduce: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  // Demand rendering: keep requesting frames only while the hover rotation is still settling.
  useFrame((state, delta) => {
    if (!g.current) return;
    const targetY = hovered.current ? THREE.MathUtils.degToRad(7) : 0;
    const targetX = hovered.current ? -0.06 : 0;
    const k = reduce ? 1 : Math.min(1, delta * 6);
    g.current.rotation.y += (targetY - g.current.rotation.y) * k;
    g.current.rotation.x += (targetX - g.current.rotation.x) * k;
    if (Math.abs(targetY - g.current.rotation.y) > 0.0005 || Math.abs(targetX - g.current.rotation.x) > 0.0005) state.invalidate();
  });
  return <group ref={g}>{children}</group>;
}

type SceneProps = { kind: CapabilityKind; onDark: boolean; hovered: RefObject<boolean>; reduce: boolean };

function Scene({ kind, onDark, hovered, reduce }: SceneProps) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 4.6]} fov={35} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 3, 4]} intensity={1.4} />
      <hemisphereLight args={["#f4f4f6", "#161619", 0.9]} />
      <pointLight position={[-3, 1, 2]} intensity={12} color="#a1a1aa" distance={10} />
      <Spinner hovered={hovered} reduce={reduce}>
        <Shape kind={kind} onDark={onDark} />
      </Spinner>
    </>
  );
}

/** One object rendered into its card's tracked DOM rect (shared canvas via drei <View>). */
export function CapabilityView({ className, ...scene }: SceneProps & { className?: string }) {
  return (
    <View className={className}>
      <Scene {...scene} />
    </View>
  );
}

/**
 * The same object in its own small canvas. Used on phones and on software-rendered devices: it
 * only redraws on hover, never on scroll, so it stays cheap where the shared full-screen canvas isn't.
 */
export function CapabilityStandalone({ className, lowPower = false, ...scene }: SceneProps & { className?: string; lowPower?: boolean }) {
  return (
    <Canvas
      className={className}
      dpr={lowPower ? 1 : [1, 1.75]}
      gl={{ antialias: !lowPower, alpha: true }}
      frameloop="demand"
      onCreated={({ gl }) => {
        enableFastUnmount(gl);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
      aria-hidden
    >
      <Scene {...scene} />
    </Canvas>
  );
}

/** Views track DOM rects, so re-render on scroll/resize/hover — and stay idle otherwise. */
function ScrollInvalidator() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const kick = () => invalidate();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("pointermove", kick, { passive: true });
    kick();
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", kick);
    };
  }, [invalidate]);
  return null;
}

/** The single WebGL context shared by every capability card. */
export function CapabilityCanvas({ eventSource }: { eventSource: RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      dpr={[1, 1.25]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 5 }}
      frameloop="demand"
      onCreated={({ gl }) => {
        enableFastUnmount(gl);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
      aria-hidden
    >
      <ScrollInvalidator />
      <View.Port />
    </Canvas>
  );
}
