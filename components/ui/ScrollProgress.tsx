"use client";

import { useDeck } from "@/stores/useDeck";

/**
 * Thin neon beam across the top that tracks scroll progress. Uses transform
 * scaleX (compositor-only, zero layout) driven by the deck store that
 * ScrollTracker already updates — no extra listeners.
 */
export function ScrollProgress() {
  const progress = useDeck((s) => s.scrollProgress);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[85] h-[2px]">
      <div
        className="h-full origin-left bg-gradient-to-r from-cyan via-[#38bdf8] to-magenta"
        style={{
          transform: `scaleX(${progress})`,
          boxShadow: "0 0 12px rgba(34,211,238,0.6)",
        }}
      />
    </div>
  );
}
