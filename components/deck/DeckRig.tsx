"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useDeck } from "@/stores/useDeck";
import { Vector3 } from "three";

// Camera keyframes per scroll progress (0..1). Gentle dolly/orbit.
const target = new Vector3();

export function DeckRig() {
  const { camera } = useThree();
  const look = useRef(new Vector3(0, 0, 0));

  useFrame(() => {
    const p = useDeck.getState().scrollProgress;
    const angle = p * Math.PI * 0.6;
    const radius = 6 - p * 1.5;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius + 1;
    const y = 0.5 + Math.sin(p * Math.PI) * 1.2;
    camera.position.lerp(target.set(x, y, z), 0.05);
    camera.lookAt(look.current.set(0, 0, 0));
  });

  return null;
}
