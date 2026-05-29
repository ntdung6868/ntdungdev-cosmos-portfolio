import { describe, it, expect } from "vitest";
import { projects, getProject } from "@/lib/projects";

describe("projects registry", () => {
  it("lists the real flagship projects with unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(slugs).toContain("cliproxyapi");
    expect(slugs).toContain("codex-cli-switcher");
    expect(slugs).toContain("claude-account-switcher");
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it("marks CLIProxyAPI as featured", () => {
    expect(getProject("cliproxyapi")?.featured).toBe(true);
  });
  it("every project points at a real GitHub repo under ntdung6868", () => {
    for (const p of projects) {
      expect(p.repo).toMatch(/^[\w.-]+$/);
      expect(p.links.github).toBe(`https://github.com/ntdung6868/${p.repo}`);
    }
  });
  it("npm-published projects carry an npm package id", () => {
    expect(getProject("codex-cli-switcher")?.npm).toBe("codex-cli-switcher");
    expect(getProject("claude-account-switcher")?.npm).toBe("claude-cli-switcher");
  });
});
