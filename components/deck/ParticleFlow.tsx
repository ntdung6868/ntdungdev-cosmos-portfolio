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
 * The `to` endpoint tracks the model node's live vertical bob each frame
 * (same sin phase as ModelNode, keyed by `seed`) so the stream stays welded
 * to the moving core instead of detaching. Additive-blended glowing points.
 */
export function ParticleFlow({
  from,
  to,
  count = 40,
  color = "#22d3ee",
  speed = 0.4,
  seed = 0,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count?: number;
  color?: string;
  speed?: number;
  seed?: number;
}) {
  const ref = useRef<Points>(null);
  const a = useMemo(() => new Vector3(...from), [from]);
  const b = useMemo(() => new Vector3(...to), [to]);

  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [count],
  );

  // reusable temporaries — zero per-frame allocation
  const liveB = useMemo(() => new Vector3(), []);
  const mid = useMemo(() => new Vector3(), []);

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
    const elapsed = state.clock.elapsedTime;
    const t = elapsed * speed;

    // Match ModelNode's bob: sin((elapsed + seed) * 0.8) * 0.12 — applied in
    // the same parent group's local space, so the stream tip rides the core.
    liveB.copy(b);
    liveB.y += Math.sin((elapsed + seed) * 0.8) * 0.12;

    // control point: midpoint lifted up for a gentle arc (not a straight ruler)
    mid.copy(a).add(liveB).multiplyScalar(0.5);
    mid.y += 0.7;

    const pos = pts.geometry.getAttribute("position");
    for (let i = 0; i < count; i++) {
      const u = (offsets[i] + t) % 1;
      const inv = 1 - u;
      // quadratic bezier a -> mid -> liveB
      const x = inv * inv * a.x + 2 * inv * u * mid.x + u * u * liveB.x;
      const y = inv * inv * a.y + 2 * inv * u * mid.y + u * u * liveB.y;
      const z = inv * inv * a.z + 2 * inv * u * mid.z + u * u * liveB.z;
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
