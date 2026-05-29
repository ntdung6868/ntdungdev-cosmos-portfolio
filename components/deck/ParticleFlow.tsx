"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  Vector3,
} from "three";

/**
 * Particles travelling from `from` to `to` along a curved path, looping.
 * Additive-blended glowing points; count scales with quality.
 */
export function ParticleFlow({
  from,
  to,
  count = 40,
  color = "#22d3ee",
  speed = 0.4,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count?: number;
  color?: string;
  speed?: number;
}) {
  const ref = useRef<Points>(null);
  const a = useMemo(() => new Vector3(...from), [from]);
  const b = useMemo(() => new Vector3(...to), [to]);
  const mid = useMemo(
    () => a.clone().add(b).multiplyScalar(0.5).add(new Vector3(0, 0.7, 0)),
    [a, b],
  );
  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [count],
  );

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new Float32BufferAttribute(new Array(count * 3).fill(0), 3),
    );
    return g;
  }, [count]);

  // Release the GPU buffer when count changes (quality flip) or on unmount.
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    const pos = pts.geometry.getAttribute("position");
    const t = state.clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const u = (offsets[i] + t) % 1;
      // quadratic bezier a -> mid -> b
      const inv = 1 - u;
      const x = inv * inv * a.x + 2 * inv * u * mid.x + u * u * b.x;
      const y = inv * inv * a.y + 2 * inv * u * mid.y + u * u * b.y;
      const z = inv * inv * a.z + 2 * inv * u * mid.z + u * u * b.z;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.085}
        color={color}
        transparent
        opacity={0.95}
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
        sizeAttenuation
      />
    </points>
  );
}
