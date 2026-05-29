import { describe, it, expect } from "vitest";
import { cn, formatCount, scramble } from "@/lib/utils";

describe("cn", () => {
  it("joins truthy class names and drops falsy ones", () => {
    expect(cn("a", false, "b", undefined, "c")).toBe("a b c");
  });
});

describe("formatCount", () => {
  it("returns the number as-is below 1000", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(942)).toBe("942");
  });
  it("compacts thousands with one decimal and a k", () => {
    expect(formatCount(1500)).toBe("1.5k");
    expect(formatCount(12000)).toBe("12k");
  });
  it("compacts millions with an m", () => {
    expect(formatCount(2_300_000)).toBe("2.3m");
  });
});

describe("scramble", () => {
  it("produces a string of the same length as the target", () => {
    expect(scramble("ROUTE", 0).length).toBe(5);
    expect(scramble("ROUTE", 1).length).toBe(5);
  });
  it("at progress >= 1 returns the exact target", () => {
    expect(scramble("ROUTE", 1)).toBe("ROUTE");
  });
  it("reveals more correct leading characters as progress increases", () => {
    const out = scramble("ROUTE", 0.6);
    expect(out.startsWith("ROU")).toBe(true);
  });
  it("preserves spaces at any progress", () => {
    expect(scramble("A B", 0.4)[1]).toBe(" ");
  });
});
