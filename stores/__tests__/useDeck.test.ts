import { describe, it, expect, beforeEach } from "vitest";
import { useDeck, MODULES } from "@/stores/useDeck";

describe("useDeck", () => {
  beforeEach(() => {
    useDeck.setState({ activeModule: "hero", scrollProgress: 0, booted: false });
  });

  it("exposes the six deck modules in order", () => {
    expect(MODULES).toEqual(["hero", "about", "work", "stack", "logs", "contact"]);
  });

  it("setActiveModule updates the active module", () => {
    useDeck.getState().setActiveModule("work");
    expect(useDeck.getState().activeModule).toBe("work");
  });

  it("setScrollProgress clamps to [0,1]", () => {
    useDeck.getState().setScrollProgress(1.7);
    expect(useDeck.getState().scrollProgress).toBe(1);
    useDeck.getState().setScrollProgress(-0.4);
    expect(useDeck.getState().scrollProgress).toBe(0);
  });

  it("markBooted flips booted to true", () => {
    useDeck.getState().markBooted();
    expect(useDeck.getState().booted).toBe(true);
  });
});
