"use client";

import { motion } from "framer-motion";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { siteConfig } from "@/lib/seo";

const ROUTES = [
  { label: "gpt", color: "#4ade80" },
  { label: "claude", color: "#f0398b" },
  { label: "gemini", color: "#38bdf8" },
  { label: "qwen", color: "#fbbf24" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section
      id="hero"
      data-module="hero"
      className="relative grid min-h-[100svh] place-items-center px-6"
    >
      {/* readability scrim so the headline always wins over the 3D behind it */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[62vh] w-[min(92vw,980px)] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(closest-side, rgba(4,5,10,0.86), rgba(4,5,10,0.55) 55%, transparent 82%)",
          filter: "blur(22px)",
        }}
      />

      <div className="relative z-10 max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, ease }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/[0.06] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.35em] text-cyan"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-term-green animate-pulse-dot" />
          ai routing console · online
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, ease, duration: 0.7 }}
          className="hero-name font-display text-6xl font-bold leading-[0.92] md:text-8xl"
        >
          {siteConfig.name}
        </motion.h1>

        <p className="mt-7 font-mono text-base text-ink/85 md:text-xl">
          <span className="text-cyan">$</span>{" "}
          <ScrambleText text={siteConfig.tagline} durationMs={1200} />
        </p>

        {/* live routing readout — the deck's signature line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-xs text-muted"
        >
          <span className="text-muted/70">route</span>
          {ROUTES.map((r, i) => (
            <span key={r.label} className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: r.color,
                    boxShadow: `0 0 8px ${r.color}`,
                  }}
                />
                {r.label}
              </span>
              {i < ROUTES.length - 1 && (
                <span className="text-muted/40">·</span>
              )}
            </span>
          ))}
          <span className="text-term-green">→ 200 OK</span>
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="#work">explore deck ↓</MagneticButton>
          <MagneticButton href={siteConfig.github} variant="ghost">
            github
          </MagneticButton>
        </div>
      </div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-muted/60"
      >
        scroll
      </motion.div>
    </section>
  );
}
