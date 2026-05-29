"use client";

import { useEffect, useRef, useState } from "react";
import { Float, RoundedBox, Html } from "@react-three/drei";
import type { Group } from "three";

const COMMANDS = [
  "proxy route --model claude  → 200 OK",
  "proxy route --model gemini  → 200 OK",
  "cxsw use cliproxy           → switched",
  "csw use work                → active: work",
];

function useTypewriter(lines: string[]) {
  const [display, setDisplay] = useState("");
  const [line, setLine] = useState(0);

  useEffect(() => {
    let char = 0;
    let hold = 0;
    const id = setInterval(() => {
      const target = lines[line];
      if (char <= target.length) {
        setDisplay(target.slice(0, char));
        char++;
      } else {
        hold++;
        if (hold > 16) {
          setLine((l) => (l + 1) % lines.length);
          char = 0;
          hold = 0;
        }
      }
    }, 55);
    return () => clearInterval(id);
  }, [line, lines]);

  return display;
}

export function Console3D() {
  const ref = useRef<Group>(null);
  const text = useTypewriter(COMMANDS);

  return (
    <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.45}>
      {/* docked to the lower-right so it frames — not collides with — the headline */}
      <group
        ref={ref}
        position={[1.9, -1.7, 1.3]}
        rotation={[0.18, -0.32, 0]}
        scale={0.82}
      >
        <RoundedBox args={[3.2, 1.85, 0.12]} radius={0.08} smoothness={4}>
          <meshStandardMaterial
            color="#0b1018"
            emissive="#0a0e1a"
            metalness={0.65}
            roughness={0.35}
          />
        </RoundedBox>
        <Html
          transform
          distanceFactor={3}
          position={[0, 0, 0.07]}
          className="select-none"
        >
          <div className="w-[420px] rounded-md border border-cyan/20 bg-black/80 p-4 font-mono text-[13px] leading-relaxed text-term-green shadow-glow">
            <div className="mb-2 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              <span className="ml-2 text-[10px] uppercase tracking-widest text-muted">
                cliproxyapi · :8317
              </span>
            </div>
            <div className="text-muted">ntdung@deck ~ %</div>
            <div className="mt-1">
              <span className="text-cyan">$</span> {text}
              <span className="animate-blink">▋</span>
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}
