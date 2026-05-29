"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { DeckScene } from "./DeckScene";
import { useDeck } from "@/stores/useDeck";

export function DeckCanvas() {
  const setQuality = useDeck((s) => s.setQuality);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 768px)").matches;
    const cores = navigator.hardwareConcurrency ?? 8;
    setQuality(reduce || small || cores <= 4 ? "low" : "high");
  }, [setQuality]);

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0.5, 7], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <DeckScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
