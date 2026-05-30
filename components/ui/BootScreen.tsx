"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDeck } from "@/stores/useDeck";

const LINES = [
  "> initializing command deck …",
  "> mounting routing graph [gpt · claude · gemini · qwen]",
  "> opening uplink to api.github.com … 200 OK",
  "> calibrating particle flow …",
  "> deck online.",
];

// Plays the boot sequence ONCE per browser-tab session. The no-flash gating
// lives in two cheaper places that run before React does:
//   1) an inline <head>/<body> script (app/layout.tsx) sets data-booted on
//      <html> synchronously before first paint when the session flag is set;
//   2) a plain CSS rule (#boot-screen) hides this overlay when data-booted=1.
// So on reloads / navigations the overlay never paints (no empty-boot flash);
// here we only need to (a) not animate when already booted, and (b) persist the
// flag the first time we finish.
const SESSION_KEY = "deck-booted";

export function BootScreen() {
  const booted = useDeck((s) => s.booted);
  const markBooted = useDeck((s) => s.markBooted);
  const [shown, setShown] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let already = false;
    try {
      already =
        sessionStorage.getItem(SESSION_KEY) === "1" ||
        document.documentElement.getAttribute("data-booted") === "1";
    } catch {
      // sessionStorage blocked — just play the boot once
    }

    if (already) {
      markBooted(); // CSS already hid the overlay → no flash, no animation
      return;
    }

    const lineId = setInterval(() => {
      setShown((n) => Math.min(LINES.length, n + 1));
    }, 360);
    const pctId = setInterval(() => {
      setPct((p) => Math.min(100, p + Math.random() * 11 + 4));
    }, 140);
    const done = setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
        document.documentElement.setAttribute("data-booted", "1");
      } catch {
        // ignore
      }
      markBooted();
    }, 2200);

    return () => {
      clearInterval(lineId);
      clearInterval(pctId);
      clearTimeout(done);
    };
  }, [markBooted]);

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          id="boot-screen"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-bg grid-bg"
        >
          <div className="w-[min(90vw,520px)] panel p-6">
            <div className="mb-4 font-mono text-xs text-muted">BOOT SEQUENCE</div>
            <div className="space-y-1 font-mono text-sm text-term-green">
              {LINES.slice(0, shown).map((l) => (
                <div key={l}>{l}</div>
              ))}
              <span className="inline-block animate-blink text-cyan">▋</span>
            </div>
            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full bg-cyan transition-[width] duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
