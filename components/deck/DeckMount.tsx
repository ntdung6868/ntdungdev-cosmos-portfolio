"use client";

import dynamic from "next/dynamic";

const DeckCanvas = dynamic(
  () => import("@/components/deck/DeckCanvas").then((m) => m.DeckCanvas),
  { ssr: false },
);

export function DeckMount() {
  return <DeckCanvas />;
}
