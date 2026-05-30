"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import { formatCount } from "@/lib/utils";
import type { ProjectStats } from "@/lib/stats";

const DURATION = 1100;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Renders a numeric stat that counts up from 0 to `value` the first time it
 * scrolls into view. Initializes its display state to the FINAL value so SSR
 * and the first client paint match exactly (no hydration warning, no flash of
 * "0"); only resets to 0 once JS is in control and the element is in view.
 */
function Counter({
  value,
  prefix,
  suffix,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      reduceMotion ||
      (typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    let started = false;

    const animate = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        setDisplay(Math.round(easeOut(t) * value));
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started) {
            started = true;
            setDisplay(0);
            animate();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, reduceMotion]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      <span className="tabular-nums">{formatCount(display)}</span>
      {suffix}
    </span>
  );
}

export function StatBadge({
  stats,
  npmVersion,
}: {
  stats?: ProjectStats;
  npmVersion?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="text-term-green animate-pulse-dot">●</span>
        {stats?.live ? "live" : "cached"}
      </span>
      {npmVersion && <span className="text-cyan">v{npmVersion}</span>}
      {typeof stats?.downloads === "number" && stats.downloads > 0 && (
        <Counter value={stats.downloads} prefix="⬇ " suffix="/mo" />
      )}
      {typeof stats?.stars === "number" && stats.stars > 0 && (
        <Counter value={stats.stars} prefix="★ " />
      )}
    </div>
  );
}
