import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchProjectStats, type ProjectStats } from "@/lib/stats";

const realFetch = globalThis.fetch;

beforeEach(() => {
  vi.restoreAllMocks();
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("fetchProjectStats", () => {
  it("combines GitHub stars and npm monthly downloads", async () => {
    globalThis.fetch = vi.fn(async (url: any) => {
      const u = String(url);
      if (u.includes("api.github.com")) {
        return new Response(
          JSON.stringify({ stargazers_count: 12, forks_count: 3, pushed_at: "2026-05-20T00:00:00Z" }),
          { status: 200 },
        );
      }
      if (u.includes("api.npmjs.org")) {
        return new Response(JSON.stringify({ downloads: 5400 }), { status: 200 });
      }
      return new Response("{}", { status: 404 });
    }) as any;

    const s = await fetchProjectStats({ repo: "CLIProxyAPI", npm: "codex-cli-switcher" });
    expect(s.stars).toBe(12);
    expect(s.forks).toBe(3);
    expect(s.downloads).toBe(5400);
    expect(s.live).toBe(true);
  });

  it("falls back gracefully when GitHub fails (no throw, live=false)", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("network down");
    }) as any;

    const s: ProjectStats = await fetchProjectStats({ repo: "CLIProxyAPI" });
    expect(s.live).toBe(false);
    expect(s.stars).toBeNull();
    expect(s.downloads).toBeNull();
  });

  it("omits npm lookup when no npm id is given", async () => {
    const spy = vi.fn(async (url: any) => {
      if (String(url).includes("api.github.com")) {
        return new Response(JSON.stringify({ stargazers_count: 1, forks_count: 0, pushed_at: "2026-01-01T00:00:00Z" }), { status: 200 });
      }
      return new Response("{}", { status: 404 });
    });
    globalThis.fetch = spy as any;

    const s = await fetchProjectStats({ repo: "9router" });
    expect(s.downloads).toBeNull();
    const calledNpm = spy.mock.calls.some((c) => String(c[0]).includes("api.npmjs.org"));
    expect(calledNpm).toBe(false);
  });
});
