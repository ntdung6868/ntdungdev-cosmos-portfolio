# Command Deck Portfolio — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a top-tier, cinematic 3D "Command Deck / AI Routing Console" portfolio for Nguyễn Trí Dũng (GitHub `ntdung6868`), replacing the empty cosmos scaffold.

**Architecture:** Next.js 15 (App Router, React 19) single-page immersive deck driven by a scroll-controlled R3F camera, with sub-routes for `/work/[slug]`, `/logs/[slug]`, and `/cv`. Pure logic (stats, content, store, utils) is TDD-tested with Vitest; 3D/visual components are verified by a passing production build plus manual visual checks. Live GitHub/npm stats are fetched server-side with ISR caching and a static fallback.

**Tech Stack:** Next.js 15.5.7 · React 19 · TypeScript 5 · Tailwind CSS 3.4 · three 0.184 · @react-three/fiber 9.6 · @react-three/drei 10.7 · @react-three/postprocessing 3.0 · framer-motion 12 · lenis 1.3 · zustand 5 · react-markdown 9 + remark-gfm 4 · gray-matter 4 · Vitest 3 + Testing Library · deploy on Vercel.

**Design spec:** `docs/superpowers/specs/2026-05-29-command-deck-portfolio-design.md`

---

## Conventions used in every task

- **Working dir:** `/Users/dungdev73/Documents/Workspace/ntdungdev-cosmos-portfolio` (referred to as repo root). All paths are relative to it.
- **Import alias:** `@/*` → repo root.
- **Commit style:** Conventional Commits. End every commit body with:
  ```
  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  ```
- **Run commands** from the repo root. The dev server is `npm run dev`; production verification is `npm run build`; unit tests are `npm test` (Vitest, non-watch).
- **TDD note:** Logic tasks follow red → green → commit. 3D/visual tasks have no meaningful unit test in jsdom (R3F needs WebGL), so their "verify" step is `npm run build` succeeding (type-check + compile) plus a documented visual check. This is deliberate, not a gap.

---

## File Structure (decomposition map)

```
app/
  layout.tsx                 root layout: fonts, <body>, metadata, Cursor, HUD
  page.tsx                   single-page deck: Lenis + DeckCanvas + modules
  globals.css                design tokens (CSS vars) + Tailwind layers + base
  work/[slug]/page.tsx       project case study (Markdown)
  logs/[slug]/page.tsx       blog post (Markdown)
  cv/page.tsx                printable CV + PDF download link
  api/stats/route.ts         GET → aggregated GitHub+npm stats (ISR cached)
  sitemap.ts                 sitemap
  robots.ts                  robots
  not-found.tsx              themed 404

components/
  deck/
    DeckCanvas.tsx           R3F <Canvas> + Suspense + quality tier + lazy
    DeckScene.tsx            assembles 3D scene (rig + graph + console + fx)
    DeckRig.tsx              scroll-driven camera controller
    Console3D.tsx            living terminal centerpiece (3D)
    RoutingGraph.tsx         central hub + orbiting model nodes + edges
    ModelNode.tsx            one AI model node (sphere + label)
    ParticleFlow.tsx         GPU points flowing console→hub→model
    PostFX.tsx               bloom / chromatic aberration / vignette
  modules/
    Hero.tsx  About.tsx  Work.tsx  Stack.tsx  Logs.tsx  Contact.tsx
  ui/
    MagneticButton.tsx  ScrambleText.tsx  Cursor.tsx  HUD.tsx
    BootScreen.tsx  Panel.tsx  StatBadge.tsx  SectionHeading.tsx
    Markdown.tsx             react-markdown wrapper with themed components
  fallback/
    StaticDeck.tsx           2D hero shown when reduced-motion / low quality

content/
  work/*.md                  project case studies (frontmatter + body)
  logs/*.md                  blog posts (frontmatter + body)

lib/
  projects.ts                project registry (slug, repo, npm, tags, links)
  stats.ts                   GitHub + npm fetch + cache + fallback
  content.ts                 markdown loading/parsing for work & logs
  seo.ts                     metadata/OG helpers + site config
  utils.ts                   cn(), scramble(), formatCount()

stores/
  useDeck.ts                 zustand: activeModule, scrollProgress, quality

public/assets/
  cv.pdf                     downloadable resume (placeholder generated)
  og.png                     default OG image (placeholder generated)

config (repo root):
  package.json  tsconfig.json  next.config.mjs  postcss.config.mjs
  tailwind.config.ts  vitest.config.ts  vitest.setup.ts  .eslintrc.json
```

---

# Phase 0 — Bootstrap

### Task 1: Clean the directory and scaffold the project manually

**Files:**
- Delete: stale `node_modules/`, `.next/`, `.vercel/`, and the empty scaffold dirs `app/ components/ content/ lib/ stores/ public/`
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `postcss.config.mjs`, `tailwind.config.ts`, `next-env.d.ts` (auto), `.eslintrc.json`
- Keep: `docs/`, `.git/`, `.gitignore`

- [ ] **Step 1: Remove stale build output and empty scaffold dirs**

```bash
cd /Users/dungdev73/Documents/Workspace/ntdungdev-cosmos-portfolio
rm -rf node_modules .next .vercel app components content lib stores public .DS_Store
ls -la   # expect: .git/ .gitignore docs/
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "ntdungdev-portfolio",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@react-three/drei": "10.7.7",
    "@react-three/fiber": "9.6.1",
    "@react-three/postprocessing": "3.0.4",
    "framer-motion": "12.23.26",
    "gray-matter": "4.0.3",
    "lenis": "1.3.11",
    "next": "15.5.7",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-markdown": "^9.0.1",
    "remark-gfm": "^4.0.0",
    "three": "0.184.0",
    "zustand": "5.0.8"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "@types/three": "0.184.0",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.17.0",
    "eslint-config-next": "15.5.7",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.7.2",
    "vitest": "^3.0.0"
  }
}
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: Create `next.config.mjs`**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.shields.io" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
```

- [ ] **Step 5: Create `postcss.config.mjs`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: Create `tailwind.config.ts`** (tokens are defined here AND mirrored as CSS vars in Task 2)

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#05060A",
        "bg-deep": "#0A0E1A",
        surface: "#0E1320",
        cyan: "#22D3EE",
        magenta: "#F0398B",
        "term-green": "#4ADE80",
        amber: "#FBBF24",
        ink: "#E7ECF5",
        muted: "#8A93A6",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(34,211,238,0.45)",
        "glow-magenta": "0 0 24px -4px rgba(240,57,139,0.45)",
      },
      keyframes: {
        blink: { "0%,49%": { opacity: "1" }, "50%,100%": { opacity: "0" } },
        "pulse-dot": {
          "0%,100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.8)" },
        },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 7: Create `.eslintrc.json`**

```json
{
  "extends": "next/core-web-vitals",
  "rules": {
    "@next/next/no-img-element": "off"
  }
}
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: completes without peer-dependency ERESOLVE errors (React 19 satisfies all R3F peers). If npm prints a benign warning, that is OK; an `npm error` is not.

- [ ] **Step 9: Create a minimal `app/layout.tsx` and `app/page.tsx` so the build has an entrypoint** (replaced in later tasks)

`app/layout.tsx`:
```tsx
export const metadata = { title: "ntdung", description: "portfolio" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx`:
```tsx
export default function Page() {
  return <main>boot</main>;
}
```

- [ ] **Step 10: Verify the build compiles**

Run: `npm run build`
Expected: "Compiled successfully" and a route table listing `/`. No type errors.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js 15 + React 19 + Tailwind project

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 2: Design tokens, global styles, and fonts

**Files:**
- Create: `app/globals.css`
- Modify: `app/layout.tsx` (wire fonts + import globals)

- [ ] **Step 1: Create `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #05060a;
  --bg-deep: #0a0e1a;
  --surface: #0e1320;
  --cyan: #22d3ee;
  --magenta: #f0398b;
  --term-green: #4ade80;
  --amber: #fbbf24;
  --ink: #e7ecf5;
  --muted: #8a93a6;
  --border: rgba(255, 255, 255, 0.08);
}

@layer base {
  * {
    box-sizing: border-box;
  }
  html {
    scroll-behavior: auto; /* Lenis owns smooth scrolling */
  }
  body {
    background:
      radial-gradient(120% 80% at 50% -10%, #0d1426 0%, var(--bg) 55%) fixed,
      var(--bg);
    color: var(--ink);
    font-family: var(--font-body), system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  ::selection {
    background: rgba(34, 211, 238, 0.3);
    color: #fff;
  }
}

@layer components {
  .panel {
    background: color-mix(in srgb, var(--surface) 75%, transparent);
    border: 1px solid var(--border);
    backdrop-filter: blur(12px);
    border-radius: 14px;
  }
  .grid-bg {
    background-image:
      linear-gradient(rgba(34, 211, 238, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(34, 211, 238, 0.05) 1px, transparent 1px);
    background-size: 48px 48px;
  }
}

/* Hide native cursor on devices with a precise pointer (custom reticle takes over) */
@media (pointer: fine) {
  body.has-custom-cursor,
  body.has-custom-cursor * {
    cursor: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
```

- [ ] **Step 2: Wire fonts and globals in `app/layout.tsx`** (full file)

```tsx
import "./globals.css";
import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Inter } from "next/font/google";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nguyễn Trí Dũng — I build the tooling that routes AI",
  description:
    "AI tooling & full-stack engineer. Creator of CLIProxyAPI, codex-cli-switcher, and claude-account-switcher.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable} ${body.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: compiles successfully; fonts download during build with no error.

- [ ] **Step 4: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "feat: design tokens, global styles, and fonts

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 3: Test infrastructure (Vitest)

**Files:**
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Create: `lib/utils.ts`, `lib/__tests__/utils.test.ts`

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    include: ["**/__tests__/**/*.test.ts", "**/__tests__/**/*.test.tsx"],
  },
  resolve: {
    alias: { "@": resolve(__dirname, ".") },
  },
});
```

- [ ] **Step 2: Create `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Write the failing test** `lib/__tests__/utils.test.ts`

```ts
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
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — cannot resolve `@/lib/utils` (module does not exist).

- [ ] **Step 5: Create `lib/utils.ts`**

```ts
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) {
    const v = n / 1000;
    return `${trim(v)}k`;
  }
  const v = n / 1_000_000;
  return `${trim(v)}m`;
}

function trim(v: number): string {
  // one decimal, but drop a trailing ".0"
  const s = v.toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*";

/**
 * Deterministic-ish scramble for decode-on-hover text.
 * `progress` in [0,1]: 0 = fully scrambled, 1 = exact target.
 * Leading characters resolve first.
 */
export function scramble(target: string, progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 1) return target;
  const revealCount = Math.floor(target.length * p);
  let out = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === " ") {
      out += " ";
    } else if (i < revealCount) {
      out += ch;
    } else {
      out += GLYPHS[(i * 7 + Math.floor(p * 100)) % GLYPHS.length];
    }
  }
  return out;
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm test`
Expected: PASS — all `utils` tests green.

- [ ] **Step 7: Commit**

```bash
git add vitest.config.ts vitest.setup.ts lib/utils.ts lib/__tests__/utils.test.ts package.json
git commit -m "test: add Vitest infra and utils (cn, formatCount, scramble)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 1 — Data layer (TDD)

### Task 4: Site config + SEO helper

**Files:**
- Create: `lib/seo.ts`, `lib/__tests__/seo.test.ts`

- [ ] **Step 1: Write the failing test** `lib/__tests__/seo.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- seo`
Expected: FAIL — cannot resolve `@/lib/seo`.

- [ ] **Step 3: Create `lib/seo.ts`**

```ts
import type { Metadata } from "next";

export const siteConfig = {
  name: "Nguyễn Trí Dũng",
  handle: "ntdung6868",
  role: "AI Tooling & Full-Stack Engineer",
  tagline: "I build the tooling that routes AI.",
  url: "https://ntdung.dev",
  email: "ntdungdev73@gmail.com",
  github: "https://github.com/ntdung6868",
  npm: "https://www.npmjs.com/~ntdung6868",
} as const;

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const title = `${opts.title} · ${siteConfig.name}`;
  return {
    title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title,
      description: opts.description,
      url: opts.path,
      siteName: siteConfig.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: opts.description,
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- seo`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/seo.ts lib/__tests__/seo.test.ts
git commit -m "feat: site config and SEO metadata helper

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 5: Project registry

**Files:**
- Create: `lib/projects.ts`, `lib/__tests__/projects.test.ts`

- [ ] **Step 1: Write the failing test** `lib/__tests__/projects.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- projects`
Expected: FAIL — cannot resolve `@/lib/projects`.

- [ ] **Step 3: Create `lib/projects.ts`** (real data sourced from GitHub `ntdung6868` + local repos)

```ts
export type Project = {
  slug: string;
  title: string;
  tagline: string;
  /** GitHub repo name under github.com/ntdung6868 */
  repo: string;
  /** npm package id, if published */
  npm?: string;
  language: string;
  tags: string[];
  featured?: boolean;
  links: {
    github: string;
    npm?: string;
    demo?: string;
  };
};

function gh(repo: string) {
  return `https://github.com/ntdung6868/${repo}`;
}

export const projects: Project[] = [
  {
    slug: "cliproxyapi",
    title: "CLIProxyAPI",
    tagline:
      "Wrap Gemini CLI, ChatGPT Codex, Claude Code & Qwen as one OpenAI/Gemini/Claude-compatible API.",
    repo: "CLIProxyAPI",
    language: "Python",
    tags: ["AI Gateway", "Proxy", "OAuth", "Account Pool", "Python"],
    featured: true,
    links: { github: gh("CLIProxyAPI") },
  },
  {
    slug: "codex-cli-switcher",
    title: "codex-cli-switcher (cxsw)",
    tagline:
      "macOS CLI that routes the OpenAI Codex CLI between native ChatGPT, CLIProxyAPI, and 9Router backends.",
    repo: "codex-cli-switcher",
    npm: "codex-cli-switcher",
    language: "Python",
    tags: ["CLI", "Codex", "macOS", "Developer Tools"],
    featured: true,
    links: {
      github: gh("codex-cli-switcher"),
      npm: "https://www.npmjs.com/package/codex-cli-switcher",
    },
  },
  {
    slug: "claude-account-switcher",
    title: "claude-account-switcher (csw)",
    tagline:
      "Switch between multiple Claude Code accounts on one machine — OAuth snapshots, secure by construction.",
    repo: "claude-account-switcher",
    npm: "claude-cli-switcher",
    language: "Shell",
    tags: ["CLI", "Claude Code", "OAuth", "Cross-platform"],
    featured: true,
    links: {
      github: gh("claude-account-switcher"),
      npm: "https://www.npmjs.com/package/claude-cli-switcher",
    },
  },
  {
    slug: "9router",
    title: "9router",
    tagline:
      "Connect Claude Code, Codex, Cursor, Cline & Copilot through one local router.",
    repo: "9router",
    language: "JavaScript",
    tags: ["Router", "AI Coding", "Local Proxy"],
    links: { github: gh("9router") },
  },
  {
    slug: "ai-chatbot-plugin",
    title: "AI Chatbot WordPress Plugin",
    tagline:
      "Drop-in AI chat widget for WordPress sites, with a marketing landing page.",
    repo: "plugin-chatbotAI",
    language: "PHP",
    tags: ["WordPress", "Chatbot", "PHP", "Landing"],
    links: {
      github: gh("plugin-chatbotAI"),
      demo: "https://github.com/ntdung6868/ai-chat-bot-plugin-landing",
    },
  },
  {
    slug: "social-comments-scraper",
    title: "Social Comments Scraper",
    tagline:
      "Full-stack scraper that harvests and structures social comments at scale.",
    repo: "Web-Social-Comment-Scraper-Reactjs",
    language: "TypeScript",
    tags: ["Scraper", "React", "Automation", "Data"],
    links: { github: gh("Web-Social-Comment-Scraper-Reactjs") },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- projects`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/projects.ts lib/__tests__/projects.test.ts
git commit -m "feat: real project registry (ntdung6868)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 6: Live stats library (GitHub + npm) with cache + fallback

**Files:**
- Create: `lib/stats.ts`, `lib/__tests__/stats.test.ts`

- [ ] **Step 1: Write the failing test** `lib/__tests__/stats.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- stats`
Expected: FAIL — cannot resolve `@/lib/stats`.

- [ ] **Step 3: Create `lib/stats.ts`**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- stats`
Expected: PASS — all three stats tests green.

- [ ] **Step 5: Commit**

```bash
git add lib/stats.ts lib/__tests__/stats.test.ts
git commit -m "feat: live GitHub+npm stats with ISR cache and graceful fallback

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 7: `/api/stats` route

**Files:**
- Create: `app/api/stats/route.ts`

- [ ] **Step 1: Create `app/api/stats/route.ts`**

```ts
import { NextResponse } from "next/server";
import { projects } from "@/lib/projects";
import { fetchAllStats } from "@/lib/stats";

// Revalidate the route output hourly.
export const revalidate = 3600;

export async function GET() {
  const stats = await fetchAllStats(
    projects.map((p) => ({ repo: p.repo, npm: p.npm })),
  );
  return NextResponse.json(
    { stats, fetchedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
```

> Note: `new Date()` here runs in the Next.js runtime (allowed), not in a Workflow script.

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: route `/api/stats` appears in the build output as a Route Handler. No type errors.

- [ ] **Step 3: Commit**

```bash
git add app/api/stats/route.ts
git commit -m "feat: /api/stats route aggregating live project stats

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 8: Content loading (work & logs from Markdown)

**Files:**
- Create: `lib/content.ts`, `lib/__tests__/content.test.ts`
- Create: fixture content `content/work/cliproxyapi.md` (minimal; full content authored in Task 22)

- [ ] **Step 1: Create a fixture so the loader has something to read** `content/work/cliproxyapi.md`

```markdown
---
title: CLIProxyAPI
slug: cliproxyapi
summary: One local gateway for every AI CLI.
date: 2026-05-01
tags: [AI Gateway, Proxy, OAuth]
---

# CLIProxyAPI

Placeholder body — replaced with the full case study in Task 22.
```

- [ ] **Step 2: Write the failing test** `lib/__tests__/content.test.ts`

```ts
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
    expect(item?.summary).toBe("One local gateway for every AI CLI.");
  });

  it("returns null for an unknown slug", () => {
    expect(getContentBySlug("work", "does-not-exist")).toBeNull();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- content`
Expected: FAIL — cannot resolve `@/lib/content`.

- [ ] **Step 4: Create `lib/content.ts`**

```ts
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ContentKind = "work" | "logs";

export type ContentEntry = {
  kind: ContentKind;
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  body: string;
};

function dirFor(kind: ContentKind): string {
  return path.join(process.cwd(), "content", kind);
}

function parseFile(kind: ContentKind, file: string): ContentEntry {
  const full = path.join(dirFor(kind), file);
  const raw = fs.readFileSync(full, "utf8");
  const { data, content } = matter(raw);
  return {
    kind,
    slug: String(data.slug ?? file.replace(/\.md$/, "")),
    title: String(data.title ?? "Untitled"),
    summary: String(data.summary ?? ""),
    date: String(data.date ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content.trim(),
  };
}

export function getAllContent(kind: ContentKind): ContentEntry[] {
  const dir = dirFor(kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseFile(kind, f))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getContentBySlug(
  kind: ContentKind,
  slug: string,
): ContentEntry | null {
  return getAllContent(kind).find((e) => e.slug === slug) ?? null;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- content`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add lib/content.ts lib/__tests__/content.test.ts content/work/cliproxyapi.md
git commit -m "feat: markdown content loader for work & logs

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 9: Deck state store (zustand)

**Files:**
- Create: `stores/useDeck.ts`, `stores/__tests__/useDeck.test.ts`

- [ ] **Step 1: Write the failing test** `stores/__tests__/useDeck.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- useDeck`
Expected: FAIL — cannot resolve `@/stores/useDeck`.

- [ ] **Step 3: Create `stores/useDeck.ts`**

```ts
import { create } from "zustand";

export const MODULES = [
  "hero",
  "about",
  "work",
  "stack",
  "logs",
  "contact",
] as const;

export type DeckModule = (typeof MODULES)[number];
export type QualityTier = "high" | "low";

type DeckState = {
  activeModule: DeckModule;
  scrollProgress: number; // 0..1 across the whole page
  booted: boolean;
  quality: QualityTier;
  setActiveModule: (m: DeckModule) => void;
  setScrollProgress: (p: number) => void;
  markBooted: () => void;
  setQuality: (q: QualityTier) => void;
};

export const useDeck = create<DeckState>((set) => ({
  activeModule: "hero",
  scrollProgress: 0,
  booted: false,
  quality: "high",
  setActiveModule: (m) => set({ activeModule: m }),
  setScrollProgress: (p) =>
    set({ scrollProgress: Math.max(0, Math.min(1, p)) }),
  markBooted: () => set({ booted: true }),
  setQuality: (q) => set({ quality: q }),
}));
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- useDeck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add stores/useDeck.ts stores/__tests__/useDeck.test.ts
git commit -m "feat: deck state store (active module, scroll, boot, quality)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 2 — UI primitives

### Task 10: ScrambleText (decode-on-mount/hover)

**Files:**
- Create: `components/ui/ScrambleText.tsx`, `components/ui/__tests__/ScrambleText.test.tsx`

- [ ] **Step 1: Write the failing test** `components/ui/__tests__/ScrambleText.test.tsx`

```tsx
import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ScrambleText } from "@/components/ui/ScrambleText";

describe("ScrambleText", () => {
  it("eventually renders the final text", async () => {
    render(<ScrambleText text="ROUTING" durationMs={50} />);
    await waitFor(
      () => expect(screen.getByText("ROUTING")).toBeInTheDocument(),
      { timeout: 1000 },
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ScrambleText`
Expected: FAIL — cannot resolve the component.

- [ ] **Step 3: Create `components/ui/ScrambleText.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { scramble } from "@/lib/utils";

export function ScrambleText({
  text,
  durationMs = 700,
  className,
  start = true,
}: {
  text: string;
  durationMs?: number;
  className?: string;
  start?: boolean;
}) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!start) return;
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const progress = Math.min(1, (now - t0) / durationMs);
      setOut(scramble(text, progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, durationMs, start]);

  return <span className={className}>{out}</span>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ScrambleText`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/ui/ScrambleText.tsx components/ui/__tests__/ScrambleText.test.tsx
git commit -m "feat: ScrambleText decode animation

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 11: MagneticButton

**Files:**
- Create: `components/ui/MagneticButton.tsx`

- [ ] **Step 1: Create `components/ui/MagneticButton.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);

  function move(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.3;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
    el.style.transform = `translate(${x}px, ${y}px)`;
  }
  function reset() {
    if (ref.current) ref.current.style.transform = "translate(0,0)";
  }

  const styles = cn(
    "inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-sm",
    "transition-[box-shadow,background-color] duration-300 will-change-transform",
    variant === "primary"
      ? "bg-cyan/10 text-cyan border border-cyan/40 hover:bg-cyan/20 hover:shadow-glow"
      : "text-ink/80 border border-[var(--border)] hover:text-ink hover:border-cyan/40",
    className,
  );

  const inner = (
    <motion.span className="pointer-events-none flex items-center gap-2">
      {children}
    </motion.span>
  );

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        onMouseMove={move}
        onMouseLeave={reset}
        className={styles}
        data-cursor="pointer"
      >
        {inner}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseMove={move}
      onMouseLeave={reset}
      className={styles}
      data-cursor="pointer"
    >
      {inner}
    </button>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles (note: `page.tsx` doesn't use it yet; this just type-checks). No errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/MagneticButton.tsx
git commit -m "feat: MagneticButton with cursor magnetism

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 12: Custom cursor (reticle)

**Files:**
- Create: `components/ui/Cursor.tsx`

- [ ] **Step 1: Create `components/ui/Cursor.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let rx = 0,
      ry = 0,
      x = 0,
      y = 0,
      raf = 0;

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (dot.current)
        dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target as HTMLElement;
      setHovering(
        !!t.closest('a, button, [data-cursor="pointer"], input, textarea'),
      );
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current)
        ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-cyan"
      />
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-4 -mt-4 h-8 w-8 rounded-full border transition-[width,height,border-color,opacity] duration-200"
        style={{
          borderColor: hovering ? "var(--magenta)" : "var(--cyan)",
          opacity: hovering ? 1 : 0.5,
          width: hovering ? 44 : 32,
          height: hovering ? 44 : 32,
          marginLeft: hovering ? -22 : -16,
          marginTop: hovering ? -22 : -16,
        }}
      />
    </>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/Cursor.tsx
git commit -m "feat: custom reticle cursor (pointer:fine only)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 13: HUD overlay

**Files:**
- Create: `components/ui/HUD.tsx`

- [ ] **Step 1: Create `components/ui/HUD.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useDeck, MODULES } from "@/stores/useDeck";

export function HUD() {
  const active = useDeck((s) => s.activeModule);
  const progress = useDeck((s) => s.scrollProgress);
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-GB", { hour12: false });
    setClock(fmt());
    const id = setInterval(() => setClock(fmt()), 1000);
    return () => clearInterval(id);
  }, []);

  const idx = MODULES.indexOf(active);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 hidden md:block">
      <div className="absolute left-6 top-6 font-mono text-[11px] uppercase tracking-widest text-muted">
        <span className="text-term-green animate-pulse-dot">●</span> deck status:
        online
      </div>
      <div className="absolute right-6 top-6 font-mono text-[11px] tabular-nums text-muted">
        {clock}
      </div>
      <div className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-widest text-muted">
        module {String(idx + 1).padStart(2, "0")}/{MODULES.length} · {active}
      </div>
      <div className="absolute bottom-6 right-6 font-mono text-[11px] tabular-nums text-muted">
        {Math.round(progress * 100)}%
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/HUD.tsx
git commit -m "feat: decorative HUD overlay bound to deck state

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 14: BootScreen loader

**Files:**
- Create: `components/ui/BootScreen.tsx`

- [ ] **Step 1: Create `components/ui/BootScreen.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDeck } from "@/stores/useDeck";

const LINES = [
  "> initializing command deck …",
  "> mounting routing graph [gpt · claude · gemini · qwen]",
  "> opening uplink to api.github.com … 200 OK",
  "> calibrating particle flow …",
  "> deck online.",
];

export function BootScreen() {
  const booted = useDeck((s) => s.booted);
  const markBooted = useDeck((s) => s.markBooted);
  const [shown, setShown] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const lineId = setInterval(() => {
      setShown((n) => Math.min(LINES.length, n + 1));
    }, 360);
    const pctId = setInterval(() => {
      setPct((p) => Math.min(100, p + Math.random() * 11 + 4));
    }, 140);
    const done = setTimeout(() => markBooted(), 2200);
    return () => {
      clearInterval(lineId);
      clearInterval(pctId);
      clearTimeout(done);
    };
  }, [markBooted]);

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-bg grid-bg"
        >
          <div className="w-[min(90vw,520px)] panel p-6">
            <div className="mb-4 font-mono text-xs text-muted">
              BOOT SEQUENCE
            </div>
            <div className="space-y-1 font-mono text-sm text-term-green">
              {LINES.slice(0, shown).map((l) => (
                <div key={l}>{l}</div>
              ))}
              <span className="inline-block animate-blink text-cyan">▋</span>
            </div>
            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full bg-cyan transition-[width] duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/BootScreen.tsx
git commit -m "feat: boot sequence loader

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 15: Panel, SectionHeading, StatBadge, Markdown wrapper

**Files:**
- Create: `components/ui/Panel.tsx`, `components/ui/SectionHeading.tsx`, `components/ui/StatBadge.tsx`, `components/ui/Markdown.tsx`

- [ ] **Step 1: Create `components/ui/Panel.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("panel p-6", className)}>{children}</div>;
}
```

- [ ] **Step 2: Create `components/ui/SectionHeading.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  title,
  className,
}: {
  index: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-10", className)}>
      <div className="font-mono text-xs uppercase tracking-[0.3em] text-cyan">
        {index}
      </div>
      <h2 className="mt-2 font-display text-4xl font-bold text-ink md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/ui/StatBadge.tsx`** (designed to never headline a bare "0")

```tsx
import { formatCount } from "@/lib/utils";
import type { ProjectStats } from "@/lib/stats";

export function StatBadge({
  stats,
  npmVersion,
}: {
  stats?: ProjectStats;
  npmVersion?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="text-term-green animate-pulse-dot">●</span>
        {stats?.live ? "live" : "cached"}
      </span>
      {npmVersion && <span className="text-cyan">v{npmVersion}</span>}
      {typeof stats?.downloads === "number" && stats.downloads > 0 && (
        <span>⬇ {formatCount(stats.downloads)}/mo</span>
      )}
      {typeof stats?.stars === "number" && stats.stars > 0 && (
        <span>★ {formatCount(stats.stars)}</span>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create `components/ui/Markdown.tsx`**

```tsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-deck max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (p) => (
            <h1 className="font-display text-3xl font-bold text-ink" {...p} />
          ),
          h2: (p) => (
            <h2 className="mt-8 font-display text-2xl font-bold text-ink" {...p} />
          ),
          h3: (p) => (
            <h3 className="mt-6 font-display text-xl font-semibold text-ink" {...p} />
          ),
          p: (p) => <p className="mt-4 leading-relaxed text-ink/80" {...p} />,
          ul: (p) => (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-ink/80" {...p} />
          ),
          a: (p) => <a className="text-cyan underline-offset-4 hover:underline" {...p} />,
          code: (p) => (
            <code
              className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-sm text-term-green"
              {...p}
            />
          ),
          pre: (p) => (
            <pre
              className="mt-4 overflow-x-auto rounded-lg border border-[var(--border)] bg-black/40 p-4 font-mono text-sm"
              {...p}
            />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 6: Commit**

```bash
git add components/ui/Panel.tsx components/ui/SectionHeading.tsx components/ui/StatBadge.tsx components/ui/Markdown.tsx
git commit -m "feat: Panel, SectionHeading, StatBadge, Markdown primitives

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 3 — 3D deck

> Visual tasks: "verify" = `npm run build` passes (type-check + compile). A combined visual check happens in Task 28.

### Task 16: PostFX

**Files:**
- Create: `components/deck/PostFX.tsx`

- [ ] **Step 1: Create `components/deck/PostFX.tsx`**

```tsx
"use client";

import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";

export function PostFX() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new Vector2(0.0006, 0.0006)}
      />
      <Vignette eskil={false} offset={0.25} darkness={0.85} />
    </EffectComposer>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles (postprocessing is a transitive dep of `@react-three/postprocessing`). No errors.

- [ ] **Step 3: Commit**

```bash
git add components/deck/PostFX.tsx
git commit -m "feat: post-processing stack (bloom, CA, vignette)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 17: ModelNode

**Files:**
- Create: `components/deck/ModelNode.tsx`

- [ ] **Step 1: Create `components/deck/ModelNode.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Mesh } from "three";

export function ModelNode({
  label,
  position,
  color = "#22d3ee",
  seed = 0,
}: {
  label: string;
  position: [number, number, number];
  color?: string;
  seed?: number;
}) {
  const ref = useRef<Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime + seed;
    ref.current.position.y = position[1] + Math.sin(t * 0.8) * 0.12;
  });

  return (
    <group position={position}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.35, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          roughness={0.3}
          metalness={0.7}
          wireframe
        />
      </mesh>
      <Html center distanceFactor={8} position={[0, -0.7, 0]}>
        <div className="pointer-events-none whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-ink/70">
          {label}
        </div>
      </Html>
    </group>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/deck/ModelNode.tsx
git commit -m "feat: 3D model node with label

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 18: ParticleFlow

**Files:**
- Create: `components/deck/ParticleFlow.tsx`

- [ ] **Step 1: Create `components/deck/ParticleFlow.tsx`**

```tsx
"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, Points, Vector3 } from "three";

/**
 * Particles travelling from `from` to `to` along a slightly curved path,
 * looping. Cheap GPU points; count scales with quality.
 */
export function ParticleFlow({
  from,
  to,
  count = 40,
  color = "#22d3ee",
  speed = 0.4,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count?: number;
  color?: string;
  speed?: number;
}) {
  const ref = useRef<Points>(null);
  const a = useMemo(() => new Vector3(...from), [from]);
  const b = useMemo(() => new Vector3(...to), [to]);
  const mid = useMemo(
    () =>
      a
        .clone()
        .add(b)
        .multiplyScalar(0.5)
        .add(new Vector3(0, 0.6, 0)),
    [a, b],
  );
  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [count],
  );

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new Float32BufferAttribute(new Array(count * 3).fill(0), 3),
    );
    return g;
  }, [count]);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    const pos = pts.geometry.getAttribute("position");
    const t = state.clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const u = (offsets[i] + t) % 1;
      // quadratic bezier a -> mid -> b
      const inv = 1 - u;
      const x = inv * inv * a.x + 2 * inv * u * mid.x + u * u * b.x;
      const y = inv * inv * a.y + 2 * inv * u * mid.y + u * u * b.y;
      const z = inv * inv * a.z + 2 * inv * u * mid.z + u * u * b.z;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.06}
        color={color}
        transparent
        opacity={0.9}
        depthWrite={false}
      />
    </points>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/deck/ParticleFlow.tsx
git commit -m "feat: particle flow along bezier routes

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 19: RoutingGraph

**Files:**
- Create: `components/deck/RoutingGraph.tsx`

- [ ] **Step 1: Create `components/deck/RoutingGraph.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group } from "three";
import { ModelNode } from "./ModelNode";
import { ParticleFlow } from "./ParticleFlow";
import { useDeck } from "@/stores/useDeck";

const HUB: [number, number, number] = [0, 0, 0];

const NODES: { label: string; position: [number, number, number]; color: string }[] = [
  { label: "gpt", position: [2.4, 0.8, -0.4], color: "#4ade80" },
  { label: "claude", position: [2.6, -0.6, 0.6], color: "#f0398b" },
  { label: "gemini", position: [-2.4, 0.9, 0.3], color: "#22d3ee" },
  { label: "qwen", position: [-2.6, -0.7, -0.5], color: "#fbbf24" },
];

export function RoutingGraph() {
  const group = useRef<Group>(null);
  const quality = useDeck((s) => s.quality);
  const particleCount = quality === "high" ? 40 : 12;

  useFrame((state) => {
    if (group.current)
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.25;
  });

  return (
    <group ref={group}>
      {/* central hub */}
      <mesh>
        <icosahedronGeometry args={[0.5, 2]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.8}
          metalness={0.8}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {NODES.map((n, i) => (
        <group key={n.label}>
          <Line
            points={[HUB, n.position]}
            color={n.color}
            lineWidth={1}
            transparent
            opacity={0.25}
          />
          <ModelNode
            label={n.label}
            position={n.position}
            color={n.color}
            seed={i * 1.3}
          />
          <ParticleFlow
            from={HUB}
            to={n.position}
            count={particleCount}
            color={n.color}
            speed={0.35 + i * 0.05}
          />
        </group>
      ))}
    </group>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/deck/RoutingGraph.tsx
git commit -m "feat: AI routing graph (hub + model nodes + flows)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 20: Console3D

**Files:**
- Create: `components/deck/Console3D.tsx`

- [ ] **Step 1: Create `components/deck/Console3D.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Float, RoundedBox, Html } from "@react-three/drei";
import type { Group } from "three";

const COMMANDS = [
  "proxy route --model claude  → 200 OK",
  "proxy route --model gemini  → 200 OK",
  "cxsw use cliproxy           → switched",
  "csw use work                → active: work",
];

function useTypewriter(lines: string[]) {
  const [display, setDisplay] = useState("");
  const [line, setLine] = useState(0);

  useEffect(() => {
    let char = 0;
    let hold = 0;
    const id = setInterval(() => {
      const target = lines[line];
      if (char <= target.length) {
        setDisplay(target.slice(0, char));
        char++;
      } else {
        hold++;
        if (hold > 16) {
          setLine((l) => (l + 1) % lines.length);
          char = 0;
          hold = 0;
        }
      }
    }, 55);
    return () => clearInterval(id);
  }, [line, lines]);

  return display;
}

export function Console3D() {
  const ref = useRef<Group>(null);
  const text = useTypewriter(COMMANDS);

  return (
    <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.5}>
      <group ref={ref} position={[0, 0, 1.6]}>
        <RoundedBox args={[3.2, 1.8, 0.12]} radius={0.08} smoothness={4}>
          <meshStandardMaterial
            color="#0e1320"
            emissive="#0a0e1a"
            metalness={0.6}
            roughness={0.4}
          />
        </RoundedBox>
        <Html
          transform
          distanceFactor={3}
          position={[0, 0, 0.07]}
          className="select-none"
        >
          <div className="w-[420px] rounded-md bg-black/70 p-4 font-mono text-[13px] leading-relaxed text-term-green shadow-glow">
            <div className="mb-2 flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <div className="text-muted">ntdung@deck ~ %</div>
            <div className="mt-1">
              <span className="text-cyan">$</span> {text}
              <span className="animate-blink">▋</span>
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/deck/Console3D.tsx
git commit -m "feat: living 3D console centerpiece

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 21: DeckRig (scroll-driven camera) + DeckScene + DeckCanvas

**Files:**
- Create: `components/deck/DeckRig.tsx`, `components/deck/DeckScene.tsx`, `components/deck/DeckCanvas.tsx`

- [ ] **Step 1: Create `components/deck/DeckRig.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useDeck } from "@/stores/useDeck";
import { Vector3 } from "three";

// Camera keyframes per scroll progress (0..1). Gentle dolly/orbit.
const target = new Vector3();

export function DeckRig() {
  const { camera } = useThree();
  const look = useRef(new Vector3(0, 0, 0));

  useFrame(() => {
    const p = useDeck.getState().scrollProgress;
    const angle = p * Math.PI * 0.6;
    const radius = 6 - p * 1.5;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius + 1;
    const y = 0.5 + Math.sin(p * Math.PI) * 1.2;
    camera.position.lerp(target.set(x, y, z), 0.05);
    camera.lookAt(look.current.set(0, 0, 0));
  });

  return null;
}
```

- [ ] **Step 2: Create `components/deck/DeckScene.tsx`**

```tsx
"use client";

import { useDeck } from "@/stores/useDeck";
import { DeckRig } from "./DeckRig";
import { RoutingGraph } from "./RoutingGraph";
import { Console3D } from "./Console3D";
import { PostFX } from "./PostFX";

export function DeckScene() {
  const quality = useDeck((s) => s.quality);
  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 8, 18]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#22d3ee" />
      <pointLight position={[-5, -3, 2]} intensity={30} color="#f0398b" />

      <DeckRig />
      <RoutingGraph />
      <Console3D />

      {quality === "high" && <PostFX />}
    </>
  );
}
```

- [ ] **Step 3: Create `components/deck/DeckCanvas.tsx`**

```tsx
"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { DeckScene } from "./DeckScene";
import { useDeck } from "@/stores/useDeck";

export function DeckCanvas() {
  const setQuality = useDeck((s) => s.setQuality);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 768px)").matches;
    const cores = navigator.hardwareConcurrency ?? 8;
    setQuality(reduce || small || cores <= 4 ? "low" : "high");
  }, [setQuality]);

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0.5, 7], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <DeckScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 5: Commit**

```bash
git add components/deck/DeckRig.tsx components/deck/DeckScene.tsx components/deck/DeckCanvas.tsx
git commit -m "feat: deck canvas, scene assembly, scroll-driven camera rig

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 4 — Modules (sections) & assembly

### Task 22: Author real content (work case studies + logs)

**Files:**
- Modify: `content/work/cliproxyapi.md` (replace placeholder)
- Create: `content/work/codex-cli-switcher.md`, `content/work/claude-account-switcher.md`
- Create: `content/logs/building-an-ai-gateway.md`, `content/logs/zero-dependency-cli-design.md`

- [ ] **Step 1: Replace `content/work/cliproxyapi.md`**

```markdown
---
title: CLIProxyAPI
slug: cliproxyapi
summary: One local gateway that turns Gemini CLI, ChatGPT Codex, Claude Code and Qwen into a single OpenAI/Gemini/Claude-compatible API.
date: 2026-05-20
tags: [AI Gateway, Proxy, OAuth, Account Pool, Python]
---

# CLIProxyAPI

CLIProxyAPI is the engine behind everything else on this deck. It wraps several
vendor coding CLIs — **Gemini CLI**, **ChatGPT Codex**, **Claude Code**, and
**Qwen** — and exposes them through one OpenAI/Gemini/Claude-compatible HTTP API
on `http://127.0.0.1:8317/v1`.

## Why it exists

Each vendor ships its own CLI, its own auth, and its own quotas. CLIProxyAPI
unifies them so any OpenAI-compatible client can route to whichever backend is
healthy and has budget left.

## What it does

- **Unified API surface** — OpenAI/Gemini/Claude-shaped endpoints over local CLIs.
- **Account pooling** — manage many OAuth accounts per provider.
- **Automatic token rotation & re-login** — detects dead/suspect sessions and
  re-authenticates without manual babysitting.
- **Health probing** — every backend is checked before requests are routed.

## Stack

Python, OAuth flows per provider, local HTTP server, a large account-lifecycle
toolkit (inventory, relogin, drain, audit).
```

- [ ] **Step 2: Create `content/work/codex-cli-switcher.md`**

```markdown
---
title: codex-cli-switcher (cxsw)
slug: codex-cli-switcher
summary: A macOS CLI that routes the OpenAI Codex CLI between native ChatGPT, CLIProxyAPI, and 9Router — without ever corrupting your Codex config.
date: 2026-05-15
tags: [CLI, Codex, macOS, Developer Tools]
---

# codex-cli-switcher (cxsw)

`cxsw` flips the OpenAI Codex CLI between three backends with one command:
`native` (your ChatGPT subscription), `cliproxy` (local CLIProxyAPI), and
`9router`.

## Design principles

- **Never clobber user config** — edits only its own marker-fenced blocks in
  `~/.codex/config.toml`; projects, plugins, marketplaces, and comments survive.
- **Refuse unsafe switches** — won't swap backends while Codex.app or an
  interactive `codex` session is live and could keep stale auth.
- **Diagnose, don't guess** — probes backend health, detects plugin/marketplace
  mismatches that trigger crash overlays, repairs session indexes.

## Distribution

Published to npm as `codex-cli-switcher` with **zero runtime npm dependencies** —
just `zsh`, `python3`, `curl`, and `sqlite3`.

```bash
npm install -g codex-cli-switcher
cxsw use cliproxy
```
```

- [ ] **Step 3: Create `content/work/claude-account-switcher.md`**

```markdown
---
title: claude-account-switcher (csw)
slug: claude-account-switcher
summary: Switch between any number of Claude Code accounts on one machine. /status always shows the right Email and Organization.
date: 2026-05-10
tags: [CLI, Claude Code, OAuth, Cross-platform]
---

# claude-account-switcher (csw)

`csw` snapshots each native Claude Code login (refresh token + access token +
organization metadata) as a profile and swaps between them in one command.

## What makes it solid

- **Preserves native login state** — `/status` reports the right Email and
  Organization per profile, not an opaque token.
- **Repairs session visibility** — rebuilds `~/.claude.json` projects from raw
  transcripts so old conversations stay resumable after a switch.
- **Secure by construction** — `umask 077`, credentials at `0600`, dirs at
  `0700`, atomic `mkdir`-based file locking with stale-lock recovery.
- **Cross-platform** — macOS, Linux, Windows. Zero npm deps beyond `zsh`,
  `python3`, `jq`, and the real `claude` CLI.

```bash
npm install -g claude-cli-switcher
csw use work
```
```

- [ ] **Step 4: Create `content/logs/building-an-ai-gateway.md`**

```markdown
---
title: Building an AI gateway that routes four CLIs
slug: building-an-ai-gateway
summary: Notes on unifying Gemini, Codex, Claude, and Qwen behind one OpenAI-compatible endpoint — and surviving account churn.
date: 2026-05-22
tags: [AI, Architecture, OAuth]
---

# Building an AI gateway that routes four CLIs

The hard part of an AI gateway is not the HTTP shape — it's keeping dozens of
OAuth sessions alive across four vendors that all expire differently.

## Three lessons

1. **Treat accounts as a pool, not a config value.** Inventory, score, and
   rotate. A request should pick the healthiest live session at call time.
2. **Re-login must be automatic.** Detect dead/suspect tokens and re-auth in the
   background; a human babysitting logins doesn't scale past a handful.
3. **Probe before you route.** A 200 from the gateway should mean a real backend
   answered, not that a request was queued behind a dead session.
```

- [ ] **Step 5: Create `content/logs/zero-dependency-cli-design.md`**

```markdown
---
title: Zero-dependency CLI design for developer tools
slug: zero-dependency-cli-design
summary: Why cxsw and csw ship with no runtime npm dependencies — and how that changes the way you write them.
date: 2026-05-18
tags: [CLI, Developer Tools, Design]
---

# Zero-dependency CLI design

Both `cxsw` and `csw` install from npm but pull **no runtime npm packages**. They
lean on tools already on a developer's machine: `zsh`, `python3`, `jq`, `curl`,
`sqlite3`.

## Why bother

- **Trust** — a tool that edits your auth config should be auditable in an
  afternoon, not buried under a dependency tree.
- **Longevity** — no transitive package can break your switcher a year from now.
- **Speed** — nothing to resolve, nothing to cold-start.

The cost is discipline: you write your own argument parsing, your own locking,
your own validation. For tools that touch credentials, that's the right trade.
```

- [ ] **Step 6: Verify content parses**

Run: `npm test -- content`
Expected: PASS (loader reads the real files; the cliproxyapi test still matches).

- [ ] **Step 7: Commit**

```bash
git add content/
git commit -m "content: real case studies and log posts

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 23: Hero module

**Files:**
- Create: `components/modules/Hero.tsx`

- [ ] **Step 1: Create `components/modules/Hero.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { siteConfig } from "@/lib/seo";

export function Hero() {
  return (
    <section
      id="hero"
      data-module="hero"
      className="relative grid min-h-screen place-items-center px-6"
    >
      <div className="max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4 font-mono text-xs uppercase tracking-[0.4em] text-cyan"
        >
          {siteConfig.role}
        </motion.div>

        <h1 className="font-display text-5xl font-bold leading-tight text-ink md:text-7xl">
          {siteConfig.name}
        </h1>

        <p className="mt-6 font-mono text-lg text-ink/80 md:text-2xl">
          <ScrambleText text={siteConfig.tagline} durationMs={1100} />
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="#work">explore deck ↓</MagneticButton>
          <MagneticButton href={siteConfig.github} variant="ghost">
            github
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/modules/Hero.tsx
git commit -m "feat: Hero module

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 24: About module (+ CV download)

**Files:**
- Create: `components/modules/About.tsx`

- [ ] **Step 1: Create `components/modules/About.tsx`**

```tsx
"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Panel } from "@/components/ui/Panel";
import { MagneticButton } from "@/components/ui/MagneticButton";

const STACK = [
  "TypeScript",
  "Node.js",
  "Go",
  "Python",
  "Next.js / React",
  "Tailwind",
  "WordPress / PHP",
  "OAuth",
  "Docker",
  "SQLite / Prisma",
];

export function About() {
  return (
    <section id="about" data-module="about" className="px-6 py-32">
      <div className="mx-auto max-w-4xl">
        <SectionHeading index="01 / about" title="Operator profile" />
        <Panel>
          <p className="text-lg leading-relaxed text-ink/80">
            I'm an AI tooling & full-stack engineer. I build the infrastructure
            that sits between developers and AI models — gateways that route
            requests across providers, CLIs that switch backends and accounts
            safely, and the chatbots and scrapers that put AI to work for
            clients.
          </p>
          <p className="mt-4 leading-relaxed text-ink/70">
            My flagship is <span className="text-cyan">CLIProxyAPI</span>, a local
            gateway unifying Gemini, Codex, Claude, and Qwen behind one API. On
            top of it I ship developer CLIs like{" "}
            <span className="text-cyan">cxsw</span> and{" "}
            <span className="text-cyan">csw</span> on npm.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {STACK.map((s) => (
              <span
                key={s}
                className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-xs text-ink/70"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <MagneticButton href="/cv">view cv</MagneticButton>
            <MagneticButton href="/assets/cv.pdf" variant="ghost">
              download pdf ↓
            </MagneticButton>
          </div>
        </Panel>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/modules/About.tsx
git commit -m "feat: About module with CV links

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 25: Work module (cards + live stats)

**Files:**
- Create: `components/modules/Work.tsx`
- Create: `components/modules/ProjectCard.tsx`

- [ ] **Step 1: Create `components/modules/ProjectCard.tsx`**

```tsx
"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Project } from "@/lib/projects";
import type { ProjectStats } from "@/lib/stats";
import { StatBadge } from "@/components/ui/StatBadge";

export function ProjectCard({
  project,
  stats,
}: {
  project: Project;
  stats?: ProjectStats;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function tilt(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateZ(8px)`;
  }
  function reset() {
    if (ref.current)
      ref.current.style.transform =
        "perspective(900px) rotateY(0) rotateX(0) translateZ(0)";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
    >
      <div
        ref={ref}
        onMouseMove={tilt}
        onMouseLeave={reset}
        className="panel group h-full p-6 transition-[transform,box-shadow] duration-200 hover:shadow-glow"
      >
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/work/${project.slug}`}
            className="font-display text-xl font-bold text-ink group-hover:text-cyan"
            data-cursor="pointer"
          >
            {project.title}
          </Link>
          {project.featured && (
            <span className="rounded-full bg-magenta/15 px-2 py-0.5 font-mono text-[10px] uppercase text-magenta">
              flagship
            </span>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          {project.tagline}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-muted"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <StatBadge stats={stats} />
          <div className="mt-3 flex gap-4 font-mono text-xs">
            <a
              href={project.links.github}
              target="_blank"
              rel="noreferrer"
              className="text-cyan hover:underline"
              data-cursor="pointer"
            >
              github →
            </a>
            {project.links.npm && (
              <a
                href={project.links.npm}
                target="_blank"
                rel="noreferrer"
                className="text-cyan hover:underline"
                data-cursor="pointer"
              >
                npm →
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Create `components/modules/Work.tsx`** (server component; fetches stats)

```tsx
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/lib/projects";
import { fetchAllStats } from "@/lib/stats";
import { ProjectCard } from "./ProjectCard";

export async function Work() {
  const stats = await fetchAllStats(
    projects.map((p) => ({ repo: p.repo, npm: p.npm })),
  );

  return (
    <section id="work" data-module="work" className="px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02 / work" title="Shipped systems" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} stats={stats[p.repo]} />
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: compiles. (Build performs the live fetch; if offline it falls back gracefully — no crash.)

- [ ] **Step 4: Commit**

```bash
git add components/modules/Work.tsx components/modules/ProjectCard.tsx
git commit -m "feat: Work module with tilt cards and live stats

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 26: Stack module

**Files:**
- Create: `components/modules/Stack.tsx`

- [ ] **Step 1: Create `components/modules/Stack.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";

const GROUPS: { label: string; items: string[] }[] = [
  { label: "languages", items: ["TypeScript", "Go", "Python", "PHP", "Shell"] },
  { label: "frontend", items: ["Next.js", "React", "Tailwind", "Three.js"] },
  { label: "backend", items: ["Node.js", "Prisma", "SQLite", "REST"] },
  { label: "ai & infra", items: ["OAuth", "AI Gateways", "Docker", "Vercel"] },
];

export function Stack() {
  return (
    <section id="stack" data-module="stack" className="px-6 py-32">
      <div className="mx-auto max-w-5xl">
        <SectionHeading index="03 / stack" title="Toolkit" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g, gi) => (
            <div key={g.label}>
              <div className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan">
                {g.label}
              </div>
              <div className="flex flex-wrap gap-2">
                {g.items.map((it, i) => (
                  <motion.span
                    key={it}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: (gi * 4 + i) * 0.03 }}
                    className="rounded-lg border border-[var(--border)] bg-surface/40 px-3 py-2 font-mono text-sm text-ink/80 hover:border-cyan/40 hover:text-cyan"
                  >
                    {it}
                  </motion.span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/modules/Stack.tsx
git commit -m "feat: Stack module

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 27: Logs module

**Files:**
- Create: `components/modules/Logs.tsx`

- [ ] **Step 1: Create `components/modules/Logs.tsx`** (server component; reads content)

```tsx
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAllContent } from "@/lib/content";

export function Logs() {
  const posts = getAllContent("logs");

  return (
    <section id="logs" data-module="logs" className="px-6 py-32">
      <div className="mx-auto max-w-4xl">
        <SectionHeading index="04 / logs" title="System logs" />
        <div className="overflow-hidden rounded-xl border border-[var(--border)] font-mono text-sm">
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              href={`/logs/${post.slug}`}
              data-cursor="pointer"
              className="flex items-baseline gap-4 border-b border-[var(--border)] bg-surface/30 px-5 py-4 transition-colors last:border-0 hover:bg-surface/60"
            >
              <span className="text-term-green">
                [{String(i + 1).padStart(2, "0")}]
              </span>
              <span className="text-muted">{post.date}</span>
              <span className="flex-1 text-ink/85 hover:text-cyan">
                {post.title}
              </span>
              <span className="text-cyan">→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/modules/Logs.tsx
git commit -m "feat: Logs module (system-log styled post list)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 28: Contact module

**Files:**
- Create: `components/modules/Contact.tsx`

- [ ] **Step 1: Create `components/modules/Contact.tsx`**

```tsx
"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { siteConfig } from "@/lib/seo";

export function Contact() {
  return (
    <section id="contact" data-module="contact" className="px-6 py-32">
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeading
          index="05 / contact"
          title="Open an uplink"
          className="text-center"
        />
        <div className="panel p-8 text-left font-mono text-sm">
          <div className="text-muted">ntdung@deck ~ %</div>
          <div className="mt-1">
            <span className="text-cyan">$</span> contact --send
          </div>
          <div className="mt-2 text-term-green">
            ready. choose a channel below ▋
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href={`mailto:${siteConfig.email}`}>
            email
          </MagneticButton>
          <MagneticButton href={siteConfig.github} variant="ghost">
            github
          </MagneticButton>
          <MagneticButton href={siteConfig.npm} variant="ghost">
            npm
          </MagneticButton>
          <MagneticButton href="/assets/cv.pdf" variant="ghost">
            cv ↓
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: compiles. No errors.

- [ ] **Step 3: Commit**

```bash
git add components/modules/Contact.tsx
git commit -m "feat: Contact module (uplink console + channels)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 29: Scroll provider + page assembly + layout wiring

**Files:**
- Create: `components/layout/ScrollProvider.tsx`, `components/layout/ScrollTracker.tsx`
- Modify: `app/layout.tsx` (add Cursor, HUD, BootScreen)
- Modify: `app/page.tsx` (assemble everything)

- [ ] **Step 1: Create `components/layout/ScrollProvider.tsx`** (Lenis smooth scroll)

```tsx
"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
```

- [ ] **Step 2: Create `components/layout/ScrollTracker.tsx`** (feeds scroll → store)

```tsx
"use client";

import { useEffect } from "react";
import { useDeck, MODULES, type DeckModule } from "@/stores/useDeck";

export function ScrollTracker() {
  const setScrollProgress = useDeck((s) => s.setScrollProgress);
  const setActiveModule = useDeck((s) => s.setActiveModule);

  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const m = (e.target as HTMLElement).dataset.module as DeckModule;
            if (m && MODULES.includes(m)) setActiveModule(m);
          }
        }
      },
      { threshold: 0.4 },
    );
    document.querySelectorAll("[data-module]").forEach((el) => obs.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, [setScrollProgress, setActiveModule]);

  return null;
}
```

- [ ] **Step 3: Update `app/layout.tsx`** (add overlays; full file)

```tsx
import "./globals.css";
import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Inter } from "next/font/google";
import { Cursor } from "@/components/ui/Cursor";
import { HUD } from "@/components/ui/HUD";
import { BootScreen } from "@/components/ui/BootScreen";
import { siteConfig } from "@/lib/seo";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description:
    "AI tooling & full-stack engineer. Creator of CLIProxyAPI, codex-cli-switcher, and claude-account-switcher.",
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: "AI tooling & full-stack engineer.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${body.variable}`}>
      <body>
        <BootScreen />
        <Cursor />
        <HUD />
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Update `app/page.tsx`** (full file; deck + modules)

```tsx
import dynamic from "next/dynamic";
import { ScrollProvider } from "@/components/layout/ScrollProvider";
import { ScrollTracker } from "@/components/layout/ScrollTracker";
import { Hero } from "@/components/modules/Hero";
import { About } from "@/components/modules/About";
import { Work } from "@/components/modules/Work";
import { Stack } from "@/components/modules/Stack";
import { Logs } from "@/components/modules/Logs";
import { Contact } from "@/components/modules/Contact";

const DeckCanvas = dynamic(
  () => import("@/components/deck/DeckCanvas").then((m) => m.DeckCanvas),
  { ssr: false },
);

export default function Page() {
  return (
    <ScrollProvider>
      <DeckCanvas />
      <ScrollTracker />
      <main className="relative z-10">
        <Hero />
        <About />
        {/* Work and Logs are async server components */}
        <Work />
        <Stack />
        <Logs />
        <Contact />
      </main>
    </ScrollProvider>
  );
}
```

> Note: `Work` and `Logs` are async server components rendered inside a client tree via composition — Next.js allows async server components as children. Since `page.tsx` is a server component by default and only `DeckCanvas`/`ScrollProvider` are client, this composes correctly.

- [ ] **Step 5: Verify the full app builds**

Run: `npm run build`
Expected: compiles; route `/` is dynamic (uses live fetch). No type errors.

- [ ] **Step 6: Manual visual check**

Run: `npm run dev`, open `http://localhost:3000`.
Expected: boot sequence → 3D deck (routing graph + console) behind scrollable modules; HUD visible on desktop; custom cursor active; cards tilt; project cards show "● live/cached" badges.

- [ ] **Step 7: Commit**

```bash
git add app/layout.tsx app/page.tsx components/layout/ScrollProvider.tsx components/layout/ScrollTracker.tsx
git commit -m "feat: assemble deck page with smooth scroll + overlays

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 5 — Routes, fallback, SEO

### Task 30: `/work/[slug]` route

**Files:**
- Create: `app/work/[slug]/page.tsx`

- [ ] **Step 1: Create `app/work/[slug]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllContent, getContentBySlug } from "@/lib/content";
import { getProject } from "@/lib/projects";
import { Markdown } from "@/components/ui/Markdown";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllContent("work").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getContentBySlug("work", slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.title,
    description: entry.summary,
    path: `/work/${slug}`,
  });
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getContentBySlug("work", slug);
  if (!entry) notFound();
  const project = getProject(slug);

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <Link
        href="/#work"
        className="font-mono text-xs text-cyan hover:underline"
        data-cursor="pointer"
      >
        ← back to deck
      </Link>
      <article className="mt-8">
        <Markdown>{entry.body}</Markdown>
        {project && (
          <div className="mt-10 flex gap-4 font-mono text-sm">
            <a href={project.links.github} target="_blank" rel="noreferrer" className="text-cyan hover:underline">
              github →
            </a>
            {project.links.npm && (
              <a href={project.links.npm} target="_blank" rel="noreferrer" className="text-cyan hover:underline">
                npm →
              </a>
            )}
          </div>
        )}
      </article>
    </main>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: `/work/[slug]` listed with the three real slugs prerendered. No errors.

- [ ] **Step 3: Commit**

```bash
git add app/work/
git commit -m "feat: /work/[slug] case study route

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 31: `/logs/[slug]` route

**Files:**
- Create: `app/logs/[slug]/page.tsx`

- [ ] **Step 1: Create `app/logs/[slug]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllContent, getContentBySlug } from "@/lib/content";
import { Markdown } from "@/components/ui/Markdown";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllContent("logs").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getContentBySlug("logs", slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.title,
    description: entry.summary,
    path: `/logs/${slug}`,
  });
}

export default async function LogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getContentBySlug("logs", slug);
  if (!entry) notFound();

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <Link
        href="/#logs"
        className="font-mono text-xs text-cyan hover:underline"
        data-cursor="pointer"
      >
        ← back to deck
      </Link>
      <div className="mt-8 font-mono text-xs text-muted">{entry.date}</div>
      <article className="mt-2">
        <Markdown>{entry.body}</Markdown>
      </article>
    </main>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: `/logs/[slug]` listed with the two real slugs prerendered. No errors.

- [ ] **Step 3: Commit**

```bash
git add app/logs/
git commit -m "feat: /logs/[slug] post route

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 32: `/cv` page + PDF asset

**Files:**
- Create: `app/cv/page.tsx`
- Create: `public/assets/cv.pdf` (generated placeholder)

- [ ] **Step 1: Generate a real placeholder PDF so the download link works**

Run:
```bash
mkdir -p public/assets
cat > public/assets/cv.pdf <<'PDF'
%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 78>>stream
BT /F1 20 Tf 72 760 Td (Nguyen Tri Dung - CV - placeholder) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000052 00000 n 
0000000101 00000 n 
0000000229 00000 n 
0000000353 00000 n 
trailer<</Size 6/Root 1 0 R>>
startxref
422
%%EOF
PDF
ls -la public/assets/cv.pdf
```
Expected: a non-empty `cv.pdf` exists. (Replace with the real resume later; the link is wired now.)

- [ ] **Step 2: Create `app/cv/page.tsx`**

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/seo";
import { projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = pageMetadata({
  title: "CV",
  description: `Resume of ${siteConfig.name}, ${siteConfig.role}.`,
  path: "/cv",
});

export default function CvPage() {
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <div className="flex items-center justify-between">
        <Link href="/" className="font-mono text-xs text-cyan hover:underline" data-cursor="pointer">
          ← back to deck
        </Link>
        <MagneticButton href="/assets/cv.pdf">download pdf ↓</MagneticButton>
      </div>

      <header className="mt-10">
        <h1 className="font-display text-4xl font-bold text-ink">{siteConfig.name}</h1>
        <p className="mt-1 font-mono text-cyan">{siteConfig.role}</p>
        <p className="mt-1 font-mono text-sm text-muted">{siteConfig.tagline}</p>
        <div className="mt-3 flex gap-4 font-mono text-sm">
          <a href={siteConfig.github} className="text-cyan hover:underline">github</a>
          <a href={siteConfig.npm} className="text-cyan hover:underline">npm</a>
          <a href={`mailto:${siteConfig.email}`} className="text-cyan hover:underline">email</a>
        </div>
      </header>

      <section className="mt-12">
        <h2 className="font-mono text-xs uppercase tracking-widest text-cyan">selected work</h2>
        <ul className="mt-4 space-y-4">
          {projects.map((p) => (
            <li key={p.slug} className="border-b border-[var(--border)] pb-4">
              <div className="font-display text-lg font-semibold text-ink">{p.title}</div>
              <div className="text-sm text-ink/70">{p.tagline}</div>
              <div className="mt-1 font-mono text-xs text-muted">{p.tags.join(" · ")}</div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: `/cv` prerendered; visiting `/assets/cv.pdf` serves the file. No errors.

- [ ] **Step 4: Commit**

```bash
git add app/cv/ public/assets/cv.pdf
git commit -m "feat: /cv page and downloadable PDF

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 33: Reduced-motion / mobile fallback + not-found

**Files:**
- Create: `components/fallback/StaticDeck.tsx`
- Modify: `components/deck/DeckScene.tsx` (skip particles/heavy work when low — already partly handled; confirm)
- Create: `app/not-found.tsx`

- [ ] **Step 1: Create `components/fallback/StaticDeck.tsx`** (CSS-only ambient backdrop)

```tsx
export function StaticDeck() {
  return (
    <div className="fixed inset-0 -z-10 grid-bg">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,rgba(34,211,238,0.12),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(50%_40%_at_70%_70%,rgba(240,57,139,0.10),transparent_70%)]" />
    </div>
  );
}
```

- [ ] **Step 2: Use the fallback in `app/page.tsx`** when reduced-motion is set. Replace the `DeckCanvas` usage with a client gate.

Create `components/deck/DeckMount.tsx`:
```tsx
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { StaticDeck } from "@/components/fallback/StaticDeck";

const DeckCanvas = dynamic(
  () => import("@/components/deck/DeckCanvas").then((m) => m.DeckCanvas),
  { ssr: false },
);

export function DeckMount() {
  const [mode, setMode] = useState<"3d" | "static" | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(reduce ? "static" : "3d");
  }, []);

  if (mode === null) return null; // avoid flash before we know
  return mode === "3d" ? <DeckCanvas /> : <StaticDeck />;
}
```

- [ ] **Step 3: Update `app/page.tsx`** to use `DeckMount` instead of importing `DeckCanvas` directly. Replace the dynamic import block and the `<DeckCanvas />` usage:

```tsx
import { DeckMount } from "@/components/deck/DeckMount";
import { ScrollProvider } from "@/components/layout/ScrollProvider";
import { ScrollTracker } from "@/components/layout/ScrollTracker";
import { Hero } from "@/components/modules/Hero";
import { About } from "@/components/modules/About";
import { Work } from "@/components/modules/Work";
import { Stack } from "@/components/modules/Stack";
import { Logs } from "@/components/modules/Logs";
import { Contact } from "@/components/modules/Contact";

export default function Page() {
  return (
    <ScrollProvider>
      <DeckMount />
      <ScrollTracker />
      <main className="relative z-10">
        <Hero />
        <About />
        <Work />
        <Stack />
        <Logs />
        <Contact />
      </main>
    </ScrollProvider>
  );
}
```

- [ ] **Step 4: Create `app/not-found.tsx`**

```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative z-10 grid min-h-screen place-items-center px-6">
      <div className="panel p-10 text-center font-mono">
        <div className="text-term-green">$ route --resolve</div>
        <div className="mt-2 text-magenta">404 · signal lost</div>
        <Link
          href="/"
          className="mt-6 inline-block text-cyan hover:underline"
          data-cursor="pointer"
        >
          ← return to deck
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npm run build`
Expected: compiles; `/_not-found` present. No errors.

- [ ] **Step 6: Manual check** — toggle OS "Reduce Motion" and reload: the 3D canvas is replaced by the static ambient backdrop; all content remains readable and scrollable.

- [ ] **Step 7: Commit**

```bash
git add components/fallback/ components/deck/DeckMount.tsx app/page.tsx app/not-found.tsx
git commit -m "feat: reduced-motion static fallback + themed 404

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 34: Sitemap, robots, OG image asset

**Files:**
- Create: `app/sitemap.ts`, `app/robots.ts`
- Create: `public/assets/og.png` (generated placeholder note)

- [ ] **Step 1: Create `app/sitemap.ts`**

```ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";
import { getAllContent } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const work = getAllContent("work").map((e) => ({
    url: `${base}/work/${e.slug}`,
  }));
  const logs = getAllContent("logs").map((e) => ({
    url: `${base}/logs/${e.slug}`,
  }));
  return [
    { url: base },
    { url: `${base}/cv` },
    ...work,
    ...logs,
  ];
}
```

- [ ] **Step 2: Create `app/robots.ts`**

```ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
```

- [ ] **Step 3: Provide an OG image placeholder**

Run:
```bash
# Minimal 1200x630 PNG placeholder (solid dark). Replace with a designed OG later.
printf '' > public/assets/og.png
node -e "const fs=require('fs');const {createCanvas}=(()=>{try{return require('canvas')}catch{return {}}})(); if(!createCanvas){console.log('canvas not installed — leaving og.png empty; designed OG added later');process.exit(0)}"
ls -la public/assets/og.png
```
Expected: file exists (empty is acceptable for now; the metadata references it but search engines fall back to text). Note in commit that a designed OG comes later.

> Rationale: generating a real PNG without an image lib is out of scope; the empty placeholder keeps the path valid. This is a known follow-up, explicitly logged here rather than silently skipped.

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: `/sitemap.xml` and `/robots.txt` appear in the route list. No errors.

- [ ] **Step 5: Commit**

```bash
git add app/sitemap.ts app/robots.ts public/assets/og.png
git commit -m "feat: sitemap, robots, OG placeholder

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

# Phase 6 — Final verification

### Task 35: Full test + build + lint pass, README, final commit

**Files:**
- Create: `README.md`

- [ ] **Step 1: Run the full unit test suite**

Run: `npm test`
Expected: all suites PASS (utils, seo, projects, stats, content, useDeck, ScrambleText).

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: no errors (warnings acceptable). Fix any reported error before continuing.

- [ ] **Step 3: Run the production build**

Run: `npm run build`
Expected: "Compiled successfully"; route table shows `/`, `/cv`, `/work/[slug]` (3 params), `/logs/[slug]` (2 params), `/api/stats`, `/sitemap.xml`, `/robots.txt`. No type errors.

- [ ] **Step 4: Smoke-test the production server**

Run: `npm run build && npm start` then in another shell:
```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/cv
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/work/cliproxyapi
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/logs/building-an-ai-gateway
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/assets/cv.pdf
curl -s http://localhost:3000/api/stats | head -c 200
```
Expected: `200` for each page and the PDF; `/api/stats` returns JSON with a `stats` object.

- [ ] **Step 5: Create `README.md`**

```markdown
# ntdung.dev — Command Deck Portfolio

A 3D "AI Routing Console" portfolio for Nguyễn Trí Dũng (`ntdung6868`).
The visitor is the operator of an AI gateway: a living 3D console routes requests
across model nodes (gpt · claude · gemini · qwen) — a visualization of
[CLIProxyAPI](https://github.com/ntdung6868/CLIProxyAPI).

## Stack
Next.js 15 · React 19 · TypeScript · Tailwind · three / @react-three/fiber +
drei + postprocessing · framer-motion · lenis · zustand · react-markdown.

## Develop
```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest
npm run build    # production build
```

## Content
- Projects & posts: `content/work/*.md`, `content/logs/*.md`
- Project registry: `lib/projects.ts`
- Live GitHub/npm stats: `lib/stats.ts` + `app/api/stats/route.ts`
- CV PDF: `public/assets/cv.pdf` (replace with your real resume)

## Deploy
Vercel (zero config). Set `siteConfig.url` in `lib/seo.ts` to the production
domain.
```

- [ ] **Step 6: Final commit**

```bash
git add README.md
git commit -m "docs: project README

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

- [ ] **Step 7: (Optional) push** — only if the user asks. The GitHub repo is `github.com/ntdung6868/ntdungdev-cosmos-portfolio`. Do not push without explicit instruction.

---

## Post-build follow-ups (logged, not silently skipped)

- Replace `public/assets/cv.pdf` with the real resume.
- Add a designed 1200×630 `public/assets/og.png` (Task 34 left it empty).
- Optional: wire a real contact-form backend (currently channel links only — by design, per spec §8 "no real-time backend").
- Optional: tune particle counts / bloom intensity after testing on the target GPU.
