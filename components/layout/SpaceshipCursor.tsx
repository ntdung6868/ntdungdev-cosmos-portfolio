"use client";

import { useEffect, useState } from "react";

export function SpaceshipCursor() {
  const [point, setPoint] = useState({ x: -80, y: -80 });

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      setPoint({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="spaceship-cursor"
      style={{ transform: `translate3d(${point.x}px, ${point.y}px, 0)` }}
    />
  );
}
