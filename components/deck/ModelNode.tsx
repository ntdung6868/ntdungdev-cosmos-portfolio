"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Mesh } from "three";

export function ModelNode({
  label,
  position,
  color = "#22d3ee",
  seed = 0,
}: {
  label: string;
  position: [number, number, number];
  color?: string;
  seed?: number;
}) {
  const ref = useRef<Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime + seed;
    ref.current.position.y = position[1] + Math.sin(t * 0.8) * 0.12;
  });

  return (
    <group position={position}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.35, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          roughness={0.3}
          metalness={0.7}
          wireframe
        />
      </mesh>
      <Html center distanceFactor={8} position={[0, -0.7, 0]}>
        <div className="pointer-events-none whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-ink/70">
          {label}
        </div>
      </Html>
    </group>
  );
}
