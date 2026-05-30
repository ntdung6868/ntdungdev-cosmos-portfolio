"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/lib/seo";

const EASE = [0.22, 1, 0.36, 1] as const;

function formatClock(date: Date) {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function StatusRail() {
  const reduceMotion = useReducedMotion();

  // Initialize to null / stable placeholders to avoid SSR hydration mismatch.
  const [mounted, setMounted] = useState(false);
  const [clock, setClock] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  // Live local clock — ticks every second (client-only).
  useEffect(() => {
    setMounted(true);
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Latency jitter — realistic 8..42ms drift. Holds a fixed value if reduced motion.
  useEffect(() => {
    const sample = () => 8 + Math.floor(Math.random() * 35); // ~8..42
    setLatency(sample());

    if (reduceMotion) return; // hold a single fixed reading.

    const id = window.setInterval(() => setLatency(sample()), 2200);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const entrance = reduceMotion
    ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.7, delay: 1.2, ease: EASE },
      };

  return (
    <motion.aside
      {...entrance}
      aria-label="deck telemetry"
      className="pointer-events-none fixed bottom-4 left-4 z-40 hidden select-none flex-col gap-1.5 font-mono text-[10px] lowercase tracking-[0.18em] text-muted md:flex"
    >
      {/* routing status */}
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full bg-term-green shadow-[0_0_8px_var(--term-green)] ${
            reduceMotion ? "" : "animate-pulse-dot"
          }`}
          aria-hidden="true"
        />
        <span>
          routing <span className="text-muted/60">·</span>{" "}
          <span className="text-term-green">nominal</span>
        </span>
      </div>

      {/* latency readout */}
      <div className="flex items-center gap-1.5">
        <span className="text-muted/60">lat</span>
        <span className="tabular-nums text-cyan">
          {latency === null ? "--" : latency}
        </span>
        <span className="text-muted/60">ms</span>
      </div>

      {/* live local clock */}
      <div className="flex items-center gap-1.5">
        <span className="text-muted/60">loc</span>
        <span className="tabular-nums text-ink/80">
          {mounted && clock ? clock : "--:--:--"}
        </span>
      </div>

      {/* availability — real mailto link, re-enables pointer events */}
      <a
        href={`mailto:${siteConfig.email}`}
        data-cursor="pointer"
        className="pointer-events-auto mt-0.5 inline-flex w-fit items-center gap-1.5 text-amber/90 underline-offset-4 transition-colors duration-300 hover:text-cyan hover:underline focus-visible:text-cyan focus-visible:underline focus-visible:outline-none"
      >
        <span className="text-amber/50">›</span>
        available for freelance &amp; collab
      </a>
    </motion.aside>
  );
}
