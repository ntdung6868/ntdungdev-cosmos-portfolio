"use client";

import { useEffect } from "react";
import { useDeck, MODULES, type DeckModule } from "@/stores/useDeck";

export function ScrollTracker() {
  const setScrollProgress = useDeck((s) => s.setScrollProgress);
  const setActiveModule = useDeck((s) => s.setActiveModule);

  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const m = (e.target as HTMLElement).dataset.module as DeckModule;
            if (m && MODULES.includes(m)) setActiveModule(m);
          }
        }
      },
      { threshold: 0.4 },
    );
    document.querySelectorAll("[data-module]").forEach((el) => obs.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, [setScrollProgress, setActiveModule]);

  return null;
}
