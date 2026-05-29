"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group } from "three";
import { ModelNode } from "./ModelNode";
import { ParticleFlow } from "./ParticleFlow";
import { useDeck } from "@/stores/useDeck";

const HUB: [number, number, number] = [0, 0, 0];

const NODES: { label: string; position: [number, number, number]; color: string }[] = [
  { label: "gpt", position: [2.4, 0.8, -0.4], color: "#4ade80" },
  { label: "claude", position: [2.6, -0.6, 0.6], color: "#f0398b" },
  { label: "gemini", position: [-2.4, 0.9, 0.3], color: "#22d3ee" },
  { label: "qwen", position: [-2.6, -0.7, -0.5], color: "#fbbf24" },
];

export function RoutingGraph() {
  const group = useRef<Group>(null);
  const quality = useDeck((s) => s.quality);
  const particleCount = quality === "high" ? 40 : 12;

  useFrame((state) => {
    if (group.current)
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.25;
  });

  return (
    <group ref={group}>
      {/* central hub */}
      <mesh>
        <icosahedronGeometry args={[0.5, 2]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.8}
          metalness={0.8}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {NODES.map((n, i) => (
        <group key={n.label}>
          <Line
            points={[HUB, n.position]}
            color={n.color}
            lineWidth={1}
            transparent
            opacity={0.25}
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
            speed={0.35 + i * 0.05}
          />
        </group>
      ))}
    </group>
  );
}
