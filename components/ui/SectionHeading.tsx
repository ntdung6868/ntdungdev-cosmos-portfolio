"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Section heading with a left→right color "wipe-fill" on the title: a dim base
 * layer sits under a bright layer revealed via clip-path inset as it scrolls in.
 * Plus a giant ghosted index numeral that drifts in. One-shot, reduced-motion safe.
 */
export function SectionHeading({
  index,
  title,
  className,
}: {
  index: string;
  title: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const big = index.trim().split(/[\s/]/)[0];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setShown(true);
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("relative mb-12", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute -left-2 -top-16 select-none font-display text-[7rem] font-bold leading-none text-white/[0.04] md:-top-20 md:text-[10rem]"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? "none" : "translateY(20px)",
          transition: "opacity 0.9s ease, transform 0.9s cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        {big}
      </span>

      <div className="relative">
        <div
          className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan"
          style={{
            opacity: shown ? 1 : 0,
            transition: "opacity 0.6s ease 0.1s",
          }}
        >
          <span
            className="h-px bg-cyan/50"
            style={{
              width: shown ? "2rem" : "0rem",
              transition: "width 0.7s cubic-bezier(0.22,1,0.36,1) 0.15s",
            }}
          />
          {index}
        </div>

        {/* wipe-fill title: dim base + bright clipped overlay */}
        <div className="relative mt-3">
          <h2 className="font-display text-4xl font-bold tracking-tight text-ink/15 md:text-6xl">
            {title}
          </h2>
          <h2
            aria-hidden
            className="absolute inset-0 font-display text-4xl font-bold tracking-tight text-ink md:text-6xl"
            style={{
              clipPath: shown ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
              transition: "clip-path 0.9s cubic-bezier(0.65,0,0.35,1) 0.2s",
            }}
          >
            {title}
          </h2>
        </div>
      </div>
    </div>
  );
}
