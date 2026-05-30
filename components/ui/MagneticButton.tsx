"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);

  function move(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.3;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
    el.style.transform = `translate(${x}px, ${y}px)`;
  }
  function reset() {
    if (ref.current) ref.current.style.transform = "translate(0,0)";
  }

  const styles = cn(
    "inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-sm",
    "transition-[box-shadow,background-color] duration-300 will-change-transform",
    variant === "primary"
      ? "bg-cyan/10 text-cyan border border-cyan/40 hover:bg-cyan/20 hover:shadow-glow"
      : "text-ink/80 border border-[var(--border)] hover:text-ink hover:border-cyan/40",
    className,
  );

  const inner = (
    <motion.span className="pointer-events-none flex items-center gap-2">
      {children}
    </motion.span>
  );

  if (href) {
    // Internal app routes (e.g. /cv) → Next <Link> for a smooth client-side
    // transition (no full document reload, so the deck/boot never re-mount).
    // Static files (/assets/*), mailto, and external http(s) stay plain <a>.
    const isInternal =
      href.startsWith("/") && !href.startsWith("/assets");

    if (isInternal) {
      return (
        <Link
          ref={ref}
          href={href}
          onMouseMove={move}
          onMouseLeave={reset}
          className={styles}
          data-cursor="pointer"
        >
          {inner}
        </Link>
      );
    }

    return (
      <a
        ref={ref}
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        onMouseMove={move}
        onMouseLeave={reset}
        className={styles}
        data-cursor="pointer"
      >
        {inner}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseMove={move}
      onMouseLeave={reset}
      className={styles}
      data-cursor="pointer"
    >
      {inner}
    </button>
  );
}
