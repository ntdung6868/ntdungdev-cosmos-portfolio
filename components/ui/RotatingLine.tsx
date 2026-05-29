"use client";

import { useEffect, useState } from "react";

/**
 * Terminal-style rotating typewriter. Types a line, holds, deletes, advances.
 * Used for the hero's "what I do" rotation.
 */
export function RotatingLine({
  lines,
  className,
  typeMs = 38,
  deleteMs = 18,
  holdMs = 1500,
}: {
  lines: string[];
  className?: string;
  typeMs?: number;
  deleteMs?: number;
  holdMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "holding" | "deleting">(
    "typing",
  );

  useEffect(() => {
    const current = lines[index % lines.length];

    if (phase === "typing") {
      if (text.length < current.length) {
        const id = setTimeout(
          () => setText(current.slice(0, text.length + 1)),
          typeMs,
        );
        return () => clearTimeout(id);
      }
      const id = setTimeout(() => setPhase("holding"), holdMs);
      return () => clearTimeout(id);
    }

    if (phase === "holding") {
      const id = setTimeout(() => setPhase("deleting"), 60);
      return () => clearTimeout(id);
    }

    // deleting
    if (text.length > 0) {
      const id = setTimeout(
        () => setText(current.slice(0, text.length - 1)),
        deleteMs,
      );
      return () => clearTimeout(id);
    }
    setPhase("typing");
    setIndex((i) => (i + 1) % lines.length);
    return undefined;
  }, [text, phase, index, lines, typeMs, deleteMs, holdMs]);

  return (
    <span className={className}>
      {text}
      <span className="animate-blink text-cyan">▋</span>
    </span>
  );
}
