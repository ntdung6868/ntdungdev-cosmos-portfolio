"use client";

import { useEffect, useState } from "react";
import { useDeck, MODULES } from "@/stores/useDeck";

export function HUD() {
  const active = useDeck((s) => s.activeModule);
  const progress = useDeck((s) => s.scrollProgress);
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-GB", { hour12: false });
    setClock(fmt());
    const id = setInterval(() => setClock(fmt()), 1000);
    return () => clearInterval(id);
  }, []);

  const idx = MODULES.indexOf(active);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 hidden md:block">
      <div className="absolute left-6 top-6 font-mono text-[11px] uppercase tracking-widest text-muted">
        <span className="text-term-green animate-pulse-dot">●</span> deck status:
        online
      </div>
      <div className="absolute right-6 top-6 font-mono text-[11px] tabular-nums text-muted">
        {clock}
      </div>
      <div className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-widest text-muted">
        module {String(idx + 1).padStart(2, "0")}/{MODULES.length} · {active}
      </div>
      <div className="absolute bottom-6 right-6 font-mono text-[11px] tabular-nums text-muted">
        {Math.round(progress * 100)}%
      </div>
    </div>
  );
}
