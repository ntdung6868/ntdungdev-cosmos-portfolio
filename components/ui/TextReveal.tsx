"use client";

import { useEffect, useRef, useState, type ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * "Paint-fill" text reveal. Each word starts dim and lifted, then settles to
 * full ink with a staggered delay as the block scrolls into view — reads like
 * the line is being inked in left-to-right. Per-word CSS transitions only
 * (transform/opacity/color), one-shot, reduced-motion safe.
 */
export function TextReveal({
  text,
  as,
  className,
  stagger = 0.04,
  start = 0,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  /** seconds between words */
  stagger?: number;
  /** initial delay (seconds) */
  start?: number;
}) {
  const Tag = (as ?? "p") as ElementType;
  const ref = useRef<HTMLElement>(null);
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
    <Tag ref={ref} className={cn(className)}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden={false}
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
    </Tag>
  );
}
