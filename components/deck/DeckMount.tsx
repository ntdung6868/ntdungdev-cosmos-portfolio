"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { StaticDeck } from "@/components/fallback/StaticDeck";

const DeckCanvas = dynamic(
  () => import("@/components/deck/DeckCanvas").then((m) => m.DeckCanvas),
  { ssr: false },
);

export function DeckMount() {
  const [mode, setMode] = useState<"3d" | "static" | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(reduce ? "static" : "3d");
  }, []);

  if (mode === null) return null; // avoid flash before we know
  return mode === "3d" ? <DeckCanvas /> : <StaticDeck />;
}
