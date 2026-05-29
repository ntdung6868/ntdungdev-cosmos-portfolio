/**
 * Full-viewport atmospheric overlay: drifting aurora mesh, CRT scanlines,
 * and a fine film grain. Sits above the 3D canvas but below content.
 * Purely decorative, non-interactive.
 */
export function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
      <div className="aurora absolute inset-0 opacity-70" />
      <div className="scanlines absolute inset-0 opacity-50" />
      <div className="grain absolute inset-0 opacity-[0.05] mix-blend-overlay" />
      {/* edge vignette for a lensed, cinematic frame */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 120% at 50% 50%, transparent 58%, rgba(2,3,7,0.55) 100%)",
        }}
      />
    </div>
  );
}
