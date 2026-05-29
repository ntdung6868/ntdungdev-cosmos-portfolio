"use client";

import { useEffect, useState } from "react";
import { scramble } from "@/lib/utils";

export function ScrambleText({
  text,
  durationMs = 700,
  className,
  start = true,
}: {
  text: string;
  durationMs?: number;
  className?: string;
  start?: boolean;
}) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!start) return;
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const progress = Math.min(1, (now - t0) / durationMs);
      setOut(scramble(text, progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, durationMs, start]);

  return <span className={className}>{out}</span>;
}
