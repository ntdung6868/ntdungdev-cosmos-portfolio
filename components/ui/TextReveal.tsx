"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * "Paint-fill" text reveal. Each word starts dim and lifted, then settles to
 * full ink with a staggered delay as the block scrolls into view — reads like
 * the line is being inked in left-to-right. Per-word CSS transitions only
 * (transform/opacity/color), one-shot, reduced-motion safe.
 */
export function TextReveal({
  text,
  className,
  stagger = 0.04,
  start = 0,
}: {
  text: string;
  className?: string;
  /** seconds between words */
  stagger?: number;
  /** initial delay (seconds) */
  start?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(false);
  const words = text.split(" ");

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
      { threshold: 0.25, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <p ref={ref} className={cn(className)}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="inline-block will-change-transform"
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? "none" : "translateY(0.5em)",
            color: shown ? "inherit" : "var(--muted)",
            transition: `opacity 0.5s ease, transform 0.6s cubic-bezier(0.22,1,0.36,1), color 0.6s ease`,
            transitionDelay: `${start + i * stagger}s`,
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
