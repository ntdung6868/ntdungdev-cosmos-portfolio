"use client";

import { create } from "zustand";

export type CosmosMode = "cosmos" | "classic";
export type TourState = "idle" | "intro" | "touring" | "focused";
export type CosmosInteractionMode = "hero" | "inspecting" | "touring";
export type CameraIntent = "overview" | "focus" | "tour";

type CosmosState = {
  currentNodeId: string;
  previousNodeId: string | null;
  inspectorNodeId: string | null;
  mode: CosmosMode;
  tourState: TourState;
  interactionMode: CosmosInteractionMode;
  introSkipped: boolean;
  cameraIntent: CameraIntent;
  isOverlayOpen: boolean;
  setCurrentNode: (nodeId: string) => void;
  setMode: (mode: CosmosMode) => void;
  setTourState: (state: TourState) => void;
  setCameraIntent: (intent: CameraIntent) => void;
  openOverlay: (nodeId: string) => void;
  closeOverlay: () => void;
  markIntroSkipped: () => void;
  goBack: () => void;
};

export const useCosmosStore = create<CosmosState>((set, get) => ({
  currentNodeId: "identity-core",
  previousNodeId: null,
  inspectorNodeId: null,
  mode: "cosmos",
  tourState: "idle",
  interactionMode: "hero",
  introSkipped: false,
  cameraIntent: "overview",
  isOverlayOpen: false,
  setCurrentNode: (nodeId) =>
    set((state) => ({
      previousNodeId: state.currentNodeId,
      currentNodeId: nodeId,
      tourState: "focused",
      cameraIntent: "focus",
    })),
  setMode: (mode) => set({ mode }),
  setTourState: (tourState) => set({ tourState }),
  setCameraIntent: (cameraIntent) => set({ cameraIntent }),
  openOverlay: (nodeId) =>
    set((state) => ({
      previousNodeId: state.currentNodeId,
      currentNodeId: nodeId,
      inspectorNodeId: nodeId,
      isOverlayOpen: true,
      tourState: "focused",
      interactionMode: "inspecting",
      cameraIntent: "focus",
    })),
  closeOverlay: () => set({ isOverlayOpen: false, inspectorNodeId: null, interactionMode: "hero" }),
  markIntroSkipped: () => set({ introSkipped: true }),
  goBack: () => {
    const previous = get().previousNodeId;
    set({
      currentNodeId: previous ?? "identity-core",
      previousNodeId: null,
      inspectorNodeId: null,
      isOverlayOpen: false,
      tourState: "focused",
      interactionMode: "hero",
      cameraIntent: previous ? "focus" : "overview",
    });
  },
}));
