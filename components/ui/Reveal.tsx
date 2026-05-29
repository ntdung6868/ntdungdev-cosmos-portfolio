"use client";

import { useEffect, useRef, useState, type ElementType } from "react";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "fade" | "scale" | "left" | "right";

/**
 * One-shot scroll reveal. Pure CSS transition on transform+opacity
 * (compositor-friendly, no per-frame JS), triggered once via
 * IntersectionObserver then unobserved. Honors prefers-reduced-motion.
 */
export function Reveal({
  children,
  as,
  variant = "up",
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  as?: ElementType;
  variant?: RevealVariant;
  /** seconds */
  delay?: number;
  className?: string;
}) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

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
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden: Record<RevealVariant, string> = {
    up: "translate3d(0,28px,0)",
    fade: "translate3d(0,0,0)",
    scale: "scale(0.96)",
    left: "translate3d(-32px,0,0)",
    right: "translate3d(32px,0,0)",
  };

  return (
    <Tag
      ref={ref}
      className={cn("will-change-transform", className)}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : hidden[variant],
        transition: `opacity 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
      }}
    >
      {children}
    </Tag>
  );
}
