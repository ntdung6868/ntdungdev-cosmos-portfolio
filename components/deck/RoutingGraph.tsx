"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { ModelNode } from "./ModelNode";
import { ParticleFlow } from "./ParticleFlow";
import { useDeck } from "@/stores/useDeck";

const HUB: [number, number, number] = [0, 0, 0];

const NODES: { label: string; position: [number, number, number]; color: string }[] = [
  { label: "gpt", position: [2.7, 1.0, -0.5], color: "#4ade80" },
  { label: "claude", position: [2.9, -0.9, 0.7], color: "#f0398b" },
  { label: "gemini", position: [-2.7, 1.1, 0.4], color: "#38bdf8" },
  { label: "qwen", position: [-2.9, -1.0, -0.6], color: "#fbbf24" },
];

export function RoutingGraph() {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const quality = useDeck((s) => s.quality);
  const particleCount = quality === "high" ? 46 : 14;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) group.current.rotation.y = Math.sin(t * 0.1) * 0.28;
    if (core.current) {
      const s = 1 + Math.sin(t * 1.6) * 0.06;
      core.current.scale.setScalar(s);
    }
  });

  return (
    // pushed slightly up and back so the hero headline reads clearly in front
    <group ref={group} position={[0, 0.2, -0.6]}>
      {/* central hub: bright core + wireframe shell */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.26, 2]} />
        <meshBasicMaterial color="#a5f3fc" toneMapped={false} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.55, 2]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.4}
          metalness={0.8}
          roughness={0.2}
          wireframe
          transparent
          opacity={0.7}
        />
      </mesh>

      {NODES.map((n, i) => (
        <group key={n.label}>
          <Line
            points={[HUB, n.position]}
            color={n.color}
            lineWidth={1.2}
            transparent
            opacity={0.4}
          />
          <ModelNode
            label={n.label}
            position={n.position}
            color={n.color}
            seed={i * 1.3}
          />
          <ParticleFlow
            from={HUB}
            to={n.position}
            count={particleCount}
            color={n.color}
            speed={0.4 + i * 0.05}
          />
        </group>
      ))}
    </group>
  );
}
