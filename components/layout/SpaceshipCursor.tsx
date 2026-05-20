"use client";

import { useEffect, useState } from "react";

export function SpaceshipCursor() {
  const [point, setPoint] = useState({ x: -80, y: -80 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const canUseCustomCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setEnabled(canUseCustomCursor);
    if (!canUseCustomCursor) return;

    const handleMove = (event: PointerEvent) => {
      setPoint({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="spaceship-cursor"
      style={{ transform: `translate3d(${point.x}px, ${point.y}px, 0)` }}
    />
  );
}
