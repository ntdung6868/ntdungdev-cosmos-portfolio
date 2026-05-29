export type ProjectStats = {
  repo: string;
  stars: number | null;
  forks: number | null;
  pushedAt: string | null;
  downloads: number | null; // npm last-month, null if not on npm or failed
  live: boolean; // true only if GitHub responded ok
};

const GH = "https://api.github.com/repos/ntdung6868";
const NPM = "https://api.npmjs.org/downloads/point/last-month";

// 1 hour ISR cache; Next dedupes/caches fetches with this hint.
const REVALIDATE = 3600;

export async function fetchProjectStats(input: {
  repo: string;
  npm?: string;
}): Promise<ProjectStats> {
  const base: ProjectStats = {
    repo: input.repo,
    stars: null,
    forks: null,
    pushedAt: null,
    downloads: null,
    live: false,
  };

  try {
    const res = await fetch(`${GH}/${input.repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: REVALIDATE },
    });
    if (res.ok) {
      const j = (await res.json()) as {
        stargazers_count?: number;
        forks_count?: number;
        pushed_at?: string;
      };
      base.stars = j.stargazers_count ?? 0;
      base.forks = j.forks_count ?? 0;
      base.pushedAt = j.pushed_at ?? null;
      base.live = true;
    }
  } catch {
    // swallow — fallback values already set, live stays false
  }

  if (input.npm) {
    try {
      const res = await fetch(`${NPM}/${input.npm}`, {
        next: { revalidate: REVALIDATE },
      });
      if (res.ok) {
        const j = (await res.json()) as { downloads?: number };
        base.downloads = j.downloads ?? 0;
      }
    } catch {
      // leave downloads null
    }
  }

  return base;
}

export async function fetchAllStats(
  inputs: { repo: string; npm?: string }[],
): Promise<Record<string, ProjectStats>> {
  const entries = await Promise.all(
    inputs.map(async (i) => [i.repo, await fetchProjectStats(i)] as const),
  );
  return Object.fromEntries(entries);
}
