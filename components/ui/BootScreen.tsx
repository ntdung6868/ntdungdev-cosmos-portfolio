"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDeck } from "@/stores/useDeck";

const LINES = [
  "> initializing command deck …",
  "> mounting routing graph [gpt · claude · gemini · qwen]",
  "> opening uplink to api.github.com … 200 OK",
  "> calibrating particle flow …",
  "> deck online.",
];

// Only play the full boot once per browser tab session. Plain page navigations
// (e.g. opening /cv, or a cross-document nav from a ?fbclid link) reset the
// in-memory store, which used to replay BOOT SEQUENCE every time. We remember
// in sessionStorage so already-booted loads skip straight to the content.
const SESSION_KEY = "deck-booted";

// useLayoutEffect on the client (decide before first paint → no flash),
// useEffect on the server (where layout effects warn and do nothing).
const useIsoLayout =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function BootScreen() {
  const booted = useDeck((s) => s.booted);
  const markBooted = useDeck((s) => s.markBooted);
  const [shown, setShown] = useState(0);
  const [pct, setPct] = useState(0);
  // true => skip animation entirely (already booted earlier this session)
  const [skip, setSkip] = useState(false);

  useIsoLayout(() => {
    let alreadyBooted = false;
    try {
      alreadyBooted = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // sessionStorage blocked (private mode / SSR) — just play the boot
    }

    if (alreadyBooted) {
      setSkip(true);
      markBooted(); // runs in the layout phase → overlay never paints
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

  // Already booted earlier this session → render nothing at all (decided in the
  // layout effect before first paint, so there is no boot flash and no exit fade).
  if (skip) return null;

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-bg grid-bg"
        >
          <div className="w-[min(90vw,520px)] panel p-6">
            <div className="mb-4 font-mono text-xs text-muted">
              BOOT SEQUENCE
            </div>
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
