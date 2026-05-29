"use client";

import { useDeck } from "@/stores/useDeck";
import { DeckRig } from "./DeckRig";
import { RoutingGraph } from "./RoutingGraph";
import { Console3D } from "./Console3D";
import { PostFX } from "./PostFX";

export function DeckScene() {
  const quality = useDeck((s) => s.quality);
  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 8, 18]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#22d3ee" />
      <pointLight position={[-5, -3, 2]} intensity={30} color="#f0398b" />

      <DeckRig />
      <RoutingGraph />
      <Console3D />

      {quality === "high" && <PostFX />}
    </>
  );
}
