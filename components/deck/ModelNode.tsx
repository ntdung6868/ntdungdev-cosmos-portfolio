"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";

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
  const ref = useRef<Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime + seed;
    // Parent <group> sits at `position`; this is a pure local bob + slow spin.
    ref.current.position.y = Math.sin(t * 0.8) * 0.12;
    ref.current.rotation.y = t * 0.3;
    ref.current.rotation.x = Math.sin(t * 0.4) * 0.3;
  });

  return (
    <group position={position}>
      <group ref={ref}>
        {/* glowing solid core — toneMapped off so bloom catches it hard */}
        <mesh>
          <icosahedronGeometry args={[0.17, 2]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        {/* wireframe shell */}
        <mesh>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.6}
            roughness={0.3}
            metalness={0.6}
            wireframe
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>
      <Html center distanceFactor={8} position={[0, -0.72, 0]}>
        <div className="pointer-events-none whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-ink/70">
          {label}
        </div>
      </Html>
    </group>
  );
}
