import { describe, it, expect } from "vitest";
import { siteConfig, pageMetadata } from "@/lib/seo";

describe("siteConfig", () => {
  it("exposes the real identity", () => {
    expect(siteConfig.name).toBe("Nguyễn Trí Dũng");
    expect(siteConfig.github).toBe("https://github.com/ntdung6868");
    expect(siteConfig.tagline).toBe("I build the tooling that routes AI.");
  });
});

describe("pageMetadata", () => {
  it("composes a title with the site name and sets canonical", () => {
    const m = pageMetadata({ title: "Work", description: "d", path: "/work/x" });
    expect(String(m.title)).toContain("Work");
    expect(String(m.title)).toContain("Nguyễn Trí Dũng");
    expect(m.alternates?.canonical).toBe("/work/x");
    expect(m.openGraph?.description).toBe("d");
  });
});
