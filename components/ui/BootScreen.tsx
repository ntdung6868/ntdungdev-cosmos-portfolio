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

export function BootScreen() {
  const booted = useDeck((s) => s.booted);
  const markBooted = useDeck((s) => s.markBooted);
  const [shown, setShown] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const lineId = setInterval(() => {
      setShown((n) => Math.min(LINES.length, n + 1));
    }, 360);
    const pctId = setInterval(() => {
      setPct((p) => Math.min(100, p + Math.random() * 11 + 4));
    }, 140);
    const done = setTimeout(() => markBooted(), 2200);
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
