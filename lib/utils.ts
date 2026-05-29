export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) {
    const v = n / 1000;
    return `${trim(v)}k`;
  }
  const v = n / 1_000_000;
  return `${trim(v)}m`;
}

function trim(v: number): string {
  // one decimal, but drop a trailing ".0"
  const s = v.toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*";

/**
 * Deterministic-ish scramble for decode-on-hover text.
 * `progress` in [0,1]: 0 = fully scrambled, 1 = exact target.
 * Leading characters resolve first.
 */
export function scramble(target: string, progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 1) return target;
  const revealCount = Math.floor(target.length * p);
  let out = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === " ") {
      out += " ";
    } else if (i < revealCount) {
      out += ch;
    } else {
      out += GLYPHS[(i * 7 + Math.floor(p * 100)) % GLYPHS.length];
    }
  }
  return out;
}
