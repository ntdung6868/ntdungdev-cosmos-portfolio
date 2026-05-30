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
  it("public projects link to a real GitHub repo under ntdung6868", () => {
    for (const p of projects) {
      expect(p.repo).toMatch(/^[\w.-]+$/);
      if (p.links.github) {
        expect(p.links.github).toBe(`https://github.com/ntdung6868/${p.repo}`);
      }
    }
  });

  it("private projects expose a live demo and no github link", () => {
    for (const slug of ["ai-chatbot-landing", "social-comments-scraper"]) {
      const p = getProject(slug);
      expect(p).toBeTruthy();
      expect(p?.links.github).toBeUndefined();
      expect(p?.links.demo).toMatch(/^https:\/\//);
    }
  });
  it("npm-published projects carry an npm package id", () => {
    expect(getProject("codex-cli-switcher")?.npm).toBe("codex-cli-switcher");
    expect(getProject("claude-account-switcher")?.npm).toBe("claude-cli-switcher");
  });
});
