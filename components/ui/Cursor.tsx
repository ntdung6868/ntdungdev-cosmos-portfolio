"use client";

import { useEffect, useRef, useState } from "react";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let rx = 0,
      ry = 0,
      x = 0,
      y = 0,
      raf = 0;

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (dot.current)
        dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target as HTMLElement;
      setHovering(
        !!t.closest('a, button, [data-cursor="pointer"], input, textarea'),
      );
    };
    const loop = () => {
      // Tight follow: ring stays close to the dot even on fast flicks, with
      // just a hint of smoothing so it still feels alive (was 0.18 = too laggy).
      rx += (x - rx) * 0.4;
      ry += (y - ry) * 0.4;
      if (ring.current)
        ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-cyan"
      />
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-4 -mt-4 h-8 w-8 rounded-full border transition-[width,height,border-color,opacity] duration-200"
        style={{
          borderColor: hovering ? "var(--magenta)" : "var(--cyan)",
          opacity: hovering ? 1 : 0.5,
          width: hovering ? 44 : 32,
          height: hovering ? 44 : 32,
          marginLeft: hovering ? -22 : -16,
          marginTop: hovering ? -22 : -16,
        }}
      />
    </>
  );
}
