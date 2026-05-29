import { describe, it, expect } from "vitest";
import { getAllContent, getContentBySlug } from "@/lib/content";

describe("content loader", () => {
  it("lists work entries with parsed frontmatter", () => {
    const items = getAllContent("work");
    const cliproxy = items.find((i) => i.slug === "cliproxyapi");
    expect(cliproxy).toBeDefined();
    expect(cliproxy?.title).toBe("CLIProxyAPI");
    expect(Array.isArray(cliproxy?.tags)).toBe(true);
  });

  it("returns one entry by slug, including the markdown body", () => {
    const item = getContentBySlug("work", "cliproxyapi");
    expect(item?.body).toContain("CLIProxyAPI");
    expect(item?.summary).toBe("One local gateway that turns Gemini CLI, ChatGPT Codex, Claude Code and Qwen into a single OpenAI/Gemini/Claude-compatible API.");
  });

  it("returns null for an unknown slug", () => {
    expect(getContentBySlug("work", "does-not-exist")).toBeNull();
  });
});
