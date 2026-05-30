"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RotatingLine } from "@/components/ui/RotatingLine";
import { siteConfig } from "@/lib/seo";

const ROUTES = [
  { label: "gpt", color: "#4ade80" },
  { label: "claude", color: "#f0398b" },
  { label: "gemini", color: "#38bdf8" },
  { label: "qwen", color: "#fbbf24" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section
      id="hero"
      data-module="hero"
      className="relative grid min-h-[100svh] place-items-center px-6"
    >
      {/* readability scrim so the headline always wins over the 3D behind it */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[68vh] w-[min(94vw,1040px)] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(closest-side, rgba(4,5,10,0.88), rgba(4,5,10,0.58) 52%, transparent 80%)",
          filter: "blur(26px)",
        }}
      />

      <div className="relative z-10 w-full max-w-5xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, ease }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/[0.06] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.35em] text-cyan"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-term-green animate-pulse-dot" />
          {siteConfig.role}
        </motion.div>

        {/* hero name + chromatic ghosts + sweeping beam */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, ease, duration: 0.7 }}
          className="relative"
        >
          {/* chromatic-split ghost: cyan, offset left */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 select-none font-display text-6xl font-bold leading-[0.9] text-cyan opacity-[0.18] blur-[2px] md:text-[8.5rem]"
            style={{ transform: "translate3d(-4px, 1px, 0)" }}
          >
            {siteConfig.name}
          </span>
          {/* chromatic-split ghost: magenta, offset right */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 select-none font-display text-6xl font-bold leading-[0.9] text-magenta opacity-[0.18] blur-[2px] md:text-[8.5rem]"
            style={{ transform: "translate3d(4px, -1px, 0)" }}
          >
            {siteConfig.name}
          </span>

          {/* real headline — stays the focal point */}
          <h1 className="hero-name relative font-display text-6xl font-bold leading-[0.9] md:text-[8.5rem]">
            {siteConfig.name}
          </h1>

          {/* sweeping glow beam underline */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mx-auto mt-5 h-px w-[min(86%,720px)] overflow-hidden"
          >
            <motion.div
              className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan to-transparent shadow-glow"
              initial={false}
              animate={
                reduce
                  ? { x: "50%", opacity: 0.35 }
                  : { x: ["-60%", "160%"], opacity: [0, 0.9, 0] }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      duration: 3.6,
                      repeat: Infinity,
                      ease,
                      repeatDelay: 0.4,
                    }
              }
            />
          </div>
        </motion.div>

        {/* rotating typewriter — shows the full breadth of what he builds */}
        <div className="mt-7 flex min-h-[2em] items-center justify-center font-mono text-base text-ink/90 md:text-2xl">
          <span className="text-cyan">$&nbsp;</span>
          <RotatingLine
            lines={siteConfig.taglines as unknown as string[]}
            className="text-glow-cyan"
          />
        </div>

        {/* capability chips — WordPress, CRM, n8n, chatbots, full-stack */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-2"
        >
          {siteConfig.capabilities.map((c, i) => (
            <motion.span
              key={c}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.07, ease }}
              whileHover={
                reduce
                  ? undefined
                  : {
                      y: -2,
                      color: "var(--cyan)",
                      borderColor: "rgba(34,211,238,0.4)",
                      boxShadow: "0 0 16px -2px rgba(34,211,238,0.45)",
                    }
              }
              className="rounded-full border border-[var(--border)] bg-white/[0.03] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-ink/65 backdrop-blur-sm hover:border-cyan/40 hover:text-cyan"
            >
              {c}
            </motion.span>
          ))}
        </motion.div>

        {/* live routing readout — the deck's signature line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.8 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-xs text-muted"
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
        animate={{ opacity: [0, 1, 1, 0.3] }}
        transition={{ delay: 1.4, duration: 2.4, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-muted/60"
      >
        scroll
      </motion.div>
    </section>
  );
}
