"use client";

import { motion } from "framer-motion";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { siteConfig } from "@/lib/seo";

export function Hero() {
  return (
    <section
      id="hero"
      data-module="hero"
      className="relative grid min-h-screen place-items-center px-6"
    >
      <div className="max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4 font-mono text-xs uppercase tracking-[0.4em] text-cyan"
        >
          {siteConfig.role}
        </motion.div>

        <h1 className="font-display text-5xl font-bold leading-tight text-ink md:text-7xl">
          {siteConfig.name}
        </h1>

        <p className="mt-6 font-mono text-lg text-ink/80 md:text-2xl">
          <ScrambleText text={siteConfig.tagline} durationMs={1100} />
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="#work">explore deck ↓</MagneticButton>
          <MagneticButton href={siteConfig.github} variant="ghost">
            github
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
