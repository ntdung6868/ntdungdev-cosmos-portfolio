"use client";

import { Stars, Sparkles, Grid } from "@react-three/drei";
import { useDeck } from "@/stores/useDeck";
import { DeckRig } from "./DeckRig";
import { RoutingGraph } from "./RoutingGraph";
import { Console3D } from "./Console3D";
import { PostFX } from "./PostFX";

export function DeckScene() {
  const quality = useDeck((s) => s.quality);
  const high = quality === "high";

  return (
    <>
      <color attach="background" args={["#04050a"]} />
      <fog attach="fog" args={["#04050a", 7, 24]} />

      {/* lighting rig — cyan key, magenta fill, cool rim */}
      <ambientLight intensity={0.35} />
      <pointLight position={[6, 5, 5]} intensity={55} color="#22d3ee" />
      <pointLight position={[-6, -2, 3]} intensity={32} color="#f0398b" />
      <pointLight position={[0, 3, -6]} intensity={26} color="#38bdf8" />

      {/* deep starfield backdrop */}
      <Stars
        radius={70}
        depth={45}
        count={high ? 1500 : 400}
        factor={3.2}
        saturation={0}
        fade
        speed={0.4}
      />

      {/* drifting glow dust in the mid-field */}
      <Sparkles
        count={high ? 70 : 24}
        scale={[16, 8, 11]}
        size={2.4}
        speed={0.25}
        color="#7dd3fc"
        opacity={0.5}
      />

      {/* synthwave control-deck floor */}
      <Grid
        position={[0, -2.75, 0]}
        args={[40, 40]}
        cellSize={0.7}
        cellThickness={0.55}
        cellColor="#0c2a32"
        sectionSize={3.5}
        sectionThickness={1}
        sectionColor="#155e6b"
        fadeDistance={28}
        fadeStrength={2.6}
        infiniteGrid
      />

      <DeckRig />
      <RoutingGraph />
      <Console3D />

      {high && <PostFX />}
    </>
  );
}
