"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { siteConfig } from "@/lib/seo";

/**
 * Marquee — a kinetic, infinitely-scrolling ticker band used as a divider
 * between the hero and the work section of the Command Deck.
 *
 * - Full-width hairline-bordered band, edge-faded via a CSS mask.
 * - Items = siteConfig.capabilities + a curated tech list, de-duped.
 * - Two copies of the list translate seamlessly; wraps at -50%.
 * - Pauses on hover/focus, brightens individual items to cyan on hover.
 * - Honors reduced motion with a static, non-animated single row.
 *
 * Animation is driven by framer-motion's useAnimationFrame + a MotionValue,
 * which gives a seamless loop and a true pause (no snapping). No global
 * @keyframes, no <style jsx> — Tailwind + framer-motion only.
 */

const TECH = [
  "Next.js",
  "React",
  "Three.js",
  "Node.js",
  "Go",
  "n8n",
  "WordPress",
  "OpenAI",
  "Claude",
  "Gemini",
  "Docker",
  "Prisma",
];

// pixels per second the track travels (full list ~28s feel)
const SPEED = 42;

export function Marquee() {
  const prefersReducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const x = useMotionValue(0);
  const trackRef = useRef<HTMLDivElement>(null);
  // Cached half-track width. Measured off the frame loop so the animation
  // never forces a synchronous layout reflow (reading scrollWidth every frame
  // was stuttering the whole page, including the custom cursor).
  const halfRef = useRef(0);

  // Combine capabilities + curated tech, de-dupe case-insensitively while
  // preserving first-seen order. Pure/stable across SSR & CSR.
  const items = useMemo(() => {
    const source = [...(siteConfig.capabilities ?? []), ...TECH];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of source) {
      const label = String(raw).trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(label);
    }
    return out;
  }, []);

  // Measure the track width once and on resize — never inside the frame loop.
  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const measure = () => {
      // Track holds two identical copies, so one copy is half the scrollWidth.
      halfRef.current = node.scrollWidth / 2;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [items]);

  // Advance the cached offset each frame; pure MotionValue write, zero reflow.
  // Wrap on a single-copy width for a seamless loop. Disabled when paused or
  // reduced-motion is requested.
  useAnimationFrame((_time, delta) => {
    if (paused || prefersReducedMotion) return;
    const half = halfRef.current;
    if (half <= 0) return;
    let next = x.get() - (SPEED * delta) / 1000;
    if (next <= -half) next += half;
    x.set(next);
  });

  // Each rendered cell: the label followed by a glowing cyan diamond divider.
  // The whole track is aria-hidden + decorative, so cells are NOT tab stops
  // (focus inside an aria-hidden subtree is a phantom-focus anti-pattern).
  const Cell = ({ label }: { label: string }) => (
    <span className="group inline-flex items-center">
      <span
        className="
          cursor-default select-none whitespace-nowrap
          font-mono text-[12px] uppercase tracking-[0.28em] text-ink/55
          transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          group-hover:text-cyan group-hover:[text-shadow:0_0_14px_rgba(34,211,238,0.55)]
        "
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className="
          mx-7 text-[10px] leading-none text-cyan/40
          [text-shadow:0_0_10px_rgba(34,211,238,0.45)]
          transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          group-hover:text-cyan/70
        "
      >
        ◆
      </span>
    </span>
  );

  const Row = ({ keyPrefix }: { keyPrefix: string }) => (
    <div className="flex flex-nowrap items-center pl-7">
      {items.map((label, idx) => (
        <Cell label={label} key={`${keyPrefix}-${label}-${idx}`} />
      ))}
    </div>
  );

  // Edge fade mask so items dissolve into the borders rather than hard-clip.
  const maskStyle = {
    WebkitMaskImage:
      "linear-gradient(to right, transparent, #000 9%, #000 91%, transparent)",
    maskImage:
      "linear-gradient(to right, transparent, #000 9%, #000 91%, transparent)",
  } as const;

  return (
    <section
      aria-label="Technologies and capabilities"
      className="relative w-full overflow-hidden border-y border-[var(--border)] bg-bg/40 py-6"
    >
      {/* faint vertical tint to seat the band in the console aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-cyan/[0.015] to-transparent"
      />

      {prefersReducedMotion ? (
        // Static, non-animated single row for reduced-motion users.
        <div
          aria-hidden="true"
          style={maskStyle}
          className="flex w-full flex-nowrap items-center justify-center overflow-hidden px-6"
        >
          <Row keyPrefix="static" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          style={maskStyle}
          className="relative flex w-full overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex w-max flex-nowrap items-center will-change-transform"
          >
            {/* Two identical copies → seamless wrap at one-copy width. */}
            <Row keyPrefix="a" />
            <Row keyPrefix="b" />
          </motion.div>
        </div>
      )}
    </section>
  );
}
