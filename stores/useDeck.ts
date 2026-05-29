import { create } from "zustand";

export const MODULES = [
  "hero",
  "about",
  "work",
  "stack",
  "logs",
  "contact",
] as const;

export type DeckModule = (typeof MODULES)[number];
export type QualityTier = "high" | "low";

type DeckState = {
  activeModule: DeckModule;
  scrollProgress: number; // 0..1 across the whole page
  booted: boolean;
  quality: QualityTier;
  setActiveModule: (m: DeckModule) => void;
  setScrollProgress: (p: number) => void;
  markBooted: () => void;
  setQuality: (q: QualityTier) => void;
};

export const useDeck = create<DeckState>((set) => ({
  activeModule: "hero",
  scrollProgress: 0,
  booted: false,
  quality: "high",
  setActiveModule: (m) => set({ activeModule: m }),
  setScrollProgress: (p) =>
    set({ scrollProgress: Math.max(0, Math.min(1, p)) }),
  markBooted: () => set({ booted: true }),
  setQuality: (q) => set({ quality: q }),
}));
