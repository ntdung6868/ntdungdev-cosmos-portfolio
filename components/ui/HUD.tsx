"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/lib/seo";

const EASE = [0.22, 1, 0.36, 1] as const;

// Order matches the on-page section flow (About precedes Work in page.tsx)
// so left-to-right nav clicks track the natural scroll direction.
const NAV = [
  { id: "about", label: "about" },
  { id: "work", label: "work" },
  { id: "stack", label: "stack" },
  { id: "logs", label: "logs" },
  { id: "contact", label: "contact" },
] as const;

export function HUD() {
  const pathname = usePathname();
  const onArticle = pathname !== "/";
  const reduce = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Scrolled background state for the fixed header.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: mark the most-visible section's nav link active.
  // Only meaningful on the home route where the sections exist.
  useEffect(() => {
    if (onArticle) {
      setActiveId(null);
      return;
    }

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.intersectionRatio);
        }
        let best: string | null = null;
        let bestRatio = 0;
        for (const [id, ratio] of visible) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = id;
          }
        }
        if (best && bestRatio > 0) setActiveId(best);
      },
      { threshold: [0, 0.15, 0.3, 0.5, 0.75, 1] },
    );

    for (const { id } of NAV) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [onArticle]);

  const openPalette = () =>
    window.dispatchEvent(new Event("open-command-palette"));

  // On the home route, intercept nav clicks and smooth-scroll in place — no
  // full document reload (which used to reset the deck and replay BOOT SEQUENCE,
  // especially from a ?fbclid link where the query string differs). On a
  // sub-route, let <Link> client-navigate to /#id and the browser scroll.
  const onNavClick = (e: React.MouseEvent, id: string) => {
    if (onArticle) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    if (typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", `/#${id}`);
    }
  };

  return (
    <motion.header
      initial={reduce ? false : { y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={[
        "fixed inset-x-0 top-0 z-[80] transition-colors duration-500",
        scrolled
          ? "border-b border-[var(--border)] bg-bg/70 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      ].join(" ")}
    >
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 md:h-16 md:px-8">
        {/* Monogram */}
        <Link
          href="/"
          data-cursor="pointer"
          aria-label={`${siteConfig.name} — home`}
          className="group flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-ink outline-none transition-colors focus-visible:text-cyan"
        >
          <span className="text-cyan transition-transform duration-500 group-hover:rotate-180 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
            ▚
          </span>
          <span className="tracking-[0.18em]">TDN</span>
        </Link>

        {/* Section nav (desktop) */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV.map(({ id, label }) => {
            const active = !onArticle && activeId === id;
            return (
              <li key={id}>
                <Link
                  href={`/#${id}`}
                  scroll={false}
                  onClick={(e) => onNavClick(e, id)}
                  data-cursor="pointer"
                  aria-current={active ? "true" : undefined}
                  className={[
                    "relative px-3 py-2 font-mono text-[11px] lowercase tracking-[0.22em] outline-none transition-colors duration-300",
                    active
                      ? "text-cyan"
                      : "text-muted hover:text-ink focus-visible:text-ink",
                  ].join(" ")}
                >
                  {label}
                  {active && (
                    <motion.span
                      layoutId={reduce ? undefined : "hud-active"}
                      className="absolute inset-x-3 -bottom-0.5 h-px bg-cyan shadow-glow"
                      transition={{ duration: 0.4, ease: EASE }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right cluster */}
        <div className="flex items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={openPalette}
            data-cursor="pointer"
            aria-label="Open command palette"
            className="flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 font-mono text-[11px] tracking-widest text-muted outline-none transition-colors duration-300 hover:border-cyan/40 hover:text-cyan focus-visible:border-cyan/40 focus-visible:text-cyan"
          >
            <span aria-hidden="true">⌘</span>
            <span aria-hidden="true">K</span>
          </button>

          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="pointer"
            aria-label={`Email ${siteConfig.name}`}
            className="hidden items-center font-mono text-[11px] lowercase tracking-[0.18em] text-muted outline-none transition-colors duration-300 hover:text-cyan focus-visible:text-cyan md:flex"
          >
            {siteConfig.email}
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
