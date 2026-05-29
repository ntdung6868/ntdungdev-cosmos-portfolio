import { describe, it, expect } from "vitest";
import { siteConfig, pageMetadata } from "@/lib/seo";

describe("siteConfig", () => {
  it("exposes the real identity", () => {
    expect(siteConfig.name).toBe("Tri Dung Nguyen");
    expect(siteConfig.github).toBe("https://github.com/ntdung6868");
    expect(siteConfig.tagline).toBe("I build the tooling that routes AI.");
  });

  it("carries rotating taglines and capability domains", () => {
    expect(siteConfig.taglines.length).toBeGreaterThanOrEqual(4);
    expect(siteConfig.taglines).toContain(siteConfig.tagline);
    expect(siteConfig.capabilities).toContain("WordPress");
    expect(siteConfig.capabilities).toContain("n8n Automation");
  });
});

describe("pageMetadata", () => {
  it("composes a title with the site name and sets canonical", () => {
    const m = pageMetadata({ title: "Work", description: "d", path: "/work/x" });
    expect(String(m.title)).toContain("Work");
    expect(String(m.title)).toContain("Tri Dung Nguyen");
    expect(m.alternates?.canonical).toBe("/work/x");
    expect(m.openGraph?.description).toBe("d");
  });
});
