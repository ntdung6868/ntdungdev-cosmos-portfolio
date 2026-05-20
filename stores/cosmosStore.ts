"use client";

import { create } from "zustand";

export type CosmosMode = "cosmos" | "classic";
export type TourState = "idle" | "intro" | "touring" | "focused";

type CosmosState = {
  currentNodeId: string;
  previousNodeId: string | null;
  mode: CosmosMode;
  tourState: TourState;
  isOverlayOpen: boolean;
  setCurrentNode: (nodeId: string) => void;
  setMode: (mode: CosmosMode) => void;
  setTourState: (state: TourState) => void;
  openOverlay: (nodeId: string) => void;
  closeOverlay: () => void;
  goBack: () => void;
};

export const useCosmosStore = create<CosmosState>((set, get) => ({
  currentNodeId: "identity-core",
  previousNodeId: null,
  mode: "cosmos",
  tourState: "idle",
  isOverlayOpen: false,
  setCurrentNode: (nodeId) =>
    set((state) => ({
      previousNodeId: state.currentNodeId,
      currentNodeId: nodeId,
      tourState: "focused",
    })),
  setMode: (mode) => set({ mode }),
  setTourState: (tourState) => set({ tourState }),
  openOverlay: (nodeId) =>
    set((state) => ({
      previousNodeId: state.currentNodeId,
      currentNodeId: nodeId,
      isOverlayOpen: true,
      tourState: "focused",
    })),
  closeOverlay: () => set({ isOverlayOpen: false }),
  goBack: () => {
    const previous = get().previousNodeId;
    set({
      currentNodeId: previous ?? "identity-core",
      previousNodeId: null,
      isOverlayOpen: false,
      tourState: "focused",
    });
  },
}));
