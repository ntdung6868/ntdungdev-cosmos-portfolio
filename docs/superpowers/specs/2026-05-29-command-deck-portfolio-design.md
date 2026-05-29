# Command Deck — Portfolio Design Spec

**Author:** Nguyễn Trí Dũng (GitHub `ntdung6868`)
**Date:** 2026-05-29
**Status:** Approved (design) — ready for implementation planning

---

## 0. Context & Decision Log

The existing `cosmos-portfolio` was a Next.js App Router project themed around a
3D "cosmos/universe". At the time of this rewrite the working tree contained only
**empty directory scaffolding** (`app/`, `components/cosmos`, `content/`, `lib/`,
`stores/` held no source files; no `package.json`), a stale `node_modules`,
`.next`, `.vercel`, and a **corrupt/empty `.git`** (no HEAD, config, refs, or
objects). Nothing of substance survives, so this is a clean "tear down and
rebuild".

The user explicitly requested: **NOT a cosmos/space theme**, a "top-tier" 3D
UI/UX, "as impressive as possible". Identity and project content are drawn from
the user's real repositories on this machine and GitHub `ntdung6868`.

### Approved decisions

| Decision | Choice |
|---|---|
| **3D concept** | **Command Deck** — an AI Routing Console (operator of an AI gateway). Not space/universe. |
| **Architecture** | Single-page immersive deck + sub-routes for `/work/[slug]` and `/logs/[slug]`. |
| **Language** | English (primary content). |
| **Content** | Real content authored from the user's actual projects. |
| **3D fidelity** | Maximum (desktop-first) with graceful mobile / reduced-motion fallbacks. |
| **Hero name** | **Nguyễn Trí Dũng** |
| **Tagline** | **"I build the tooling that routes AI."** |
| **Live stats** | Yes — pull GitHub stars + npm downloads, cached (ISR ~1h), with static fallback. |
| **CV** | Yes — dedicated CV/Resume with downloadable PDF. |

---

## 1. Core Concept

The visitor is an **operator of an AI gateway**. The entire site is a 3D
**command deck** floating in a dark control-room void (Blade Runner / TRON /
dev-synthwave — deliberately *not* outer space). The centerpiece is a **living 3D
terminal/console**; behind it sits an **AI routing graph** of model nodes
(GPT · Claude · Gemini · Qwen) with data particles flowing along the routes — a
literal visualization of the user's flagship project **CLIProxyAPI**.

**Mood:** dark, cinematic, neon. The site should read as "a real engineer who
builds AI systems," never a template.

---

## 2. Visual Language

### Color tokens
```
--bg            #05060A   near-black with a blue cast
--bg-deep       #0A0E1A   gradient floor
--surface       #0E1320   glass panels (backdrop-blur, 1px border)
--cyan          #22D3EE   primary accent — routes / glow
--magenta       #F0398B   secondary — hover / emphasis
--term-green    #4ADE80   status OK, code, "200 OK"
--amber         #FBBF24   rare warning / highlight
--text          #E7ECF5
--text-muted    #8A93A6
--border        rgba(255,255,255,0.08)
```

### Typography
- **Display / Hero:** `Space Grotesk` (large, modern).
- **Mono / Terminal:** `JetBrains Mono` (CLI, code, stats).
- **Body:** `Inter`.
- Loaded via `next/font` (self-hosted, no layout shift).

---

## 3. Information Architecture

Vertical scroll; each section is a "module" of the deck. Scroll drives a
cinematic 3D camera (soft scroll-snap). Sub-routes give SEO + shareable URLs.

| # | Module | Content | 3D treatment |
|---|--------|---------|--------------|
| 00 | **Boot / Hero** | Name, tagline, auto-typing console, "Explore deck" CTA | 3D console + AI routing graph, particle flow, bloom |
| 01 | **About** | Bio (AI tooling + full-stack engineer), stack chips, CV download | Camera dolly to a tilted 3D "ID panel" |
| 02 | **Work / Repos** | Real project cards with live ⭐/⬇ | Tilted 3D card grid; hover = tilt + glow + lift |
| 03 | **Stack / Skills** | TS · Go · Python · Next · React · Docker · OAuth · WP… | Rotating cluster of 3D "skill nodes" |
| 04 | **Logs / Blog** | MDX posts styled as "system logs" | Terminal log list → `/logs/[slug]` |
| 05 | **Contact** | GitHub, npm, email, contact form, CV | "Uplink" console (`contact --send`) |

**Sub-routes (SEO + share):**
- `/work/[slug]` — per-project case study (MDX).
- `/logs/[slug]` — per-post article (MDX).
- `/cv` — printable CV page + link to downloadable PDF (`/public/assets/cv.pdf`).

Entering a sub-route performs a "zoom into module" transition for continuity.

---

## 4. "Top-tier" detail list (desktop-first)

- **Hero typing console:** auto-types e.g. `proxy route --model claude → 200 OK`,
  blinking cursor; particle fires along the route to the "claude" node.
- **AI Routing Graph (3D):** 4 model nodes orbit a central hub; "request"
  particles travel console → hub → model → back (CLIProxyAPI routing metaphor).
- **Postprocessing:** Bloom + subtle chromatic aberration + vignette + fine film
  grain → cinematic.
- **Custom cursor:** reticle/crosshair that magnetically nudges toward
  interactive elements.
- **Magnetic buttons** + **scramble/decode text** on hover; smooth section
  transitions.
- **Decorative HUD:** clock, "deck status: ONLINE", FPS-style readout (cosmetic).
- **Boot sequence loader:** progress bar + streaming log lines while 3D assets
  load.

---

## 5. Content (real, authored from the user's projects)

Primary projects (GitHub `ntdung6868`):

1. **CLIProxyAPI** — AI gateway proxy. Unifies Gemini / Codex / Claude / Qwen
   CLIs into an OpenAI-compatible API; manages account pools, token rotation, and
   automatic re-login. *(Flagship — the "star" of the deck.)*
2. **codex-cli-switcher (`cxsw`)** — npm. Switches the Codex CLI backend
   (native / cliproxy / 9router), backend health probes, safe config edits.
   *(npm downloads — live.)*
3. **claude-account-switcher (`csw`)** — npm. Multi-account manager for Claude
   Code; OAuth snapshots, cross-platform, secure-by-construction, file-locking.
   *(npm downloads — live.)*
4. **AI Chatbot + Landing** — `landing-chatbot-ai` / `Plugin[dungdev]` / `QCV`:
   AI chatbot widgets + landing pages / WordPress themes for clients.
5. **Web Scraper** — full-stack scraper (Node + Prisma backend, web frontend),
   crawling/automation.
6. **chatgpt-tool** — automation / recon tooling for ChatGPT.

**Skills/stack:** TypeScript, Node.js, Go, Python, Next.js/React, Tailwind,
WordPress, macOS CLI/app, OAuth, Docker, SQLite/Prisma.

**Live stats:** `/api/stats` aggregates GitHub stars + npm download counts,
cached with ISR (~1h revalidate). Always renders with a static fallback so the
layout never breaks if an upstream API fails or is offline.

**Tagline:** "I build the tooling that routes AI."

---

## 6. Technical Stack

- **Next.js 14 (App Router)** + **TypeScript** + **Tailwind CSS**.
- **3D:** `@react-three/fiber`, `@react-three/drei`,
  `@react-three/postprocessing`, `three`.
- **Motion/UX:** `framer-motion` (UI + scroll), `lenis` (smooth scroll),
  `zustand` (scene/scroll state).
- **Content:** MDX for `work` and `logs`. `next/font` for fonts.
- **Deploy:** Vercel.

### Performance & accessibility (non-negotiable)
- Mobile fallback: reduced particle count, postFX off/cheap, simpler camera.
- Respect `prefers-reduced-motion`: serve a clean 2D version of each module.
- Lazy-load the R3F `Canvas`; code-split heavy 3D; suspense + boot loader.
- Full SEO: per-route metadata, OpenGraph/Twitter cards, sitemap, robots.

---

## 7. Module / File Architecture

Each unit has one clear purpose, a defined interface, and is independently
understandable and testable.

```
app/
  layout.tsx                 root layout, fonts, metadata
  page.tsx                   the single-page deck (assembles modules)
  globals.css                tokens + base styles
  work/[slug]/page.tsx       project case study (MDX)
  logs/[slug]/page.tsx       blog post (MDX)
  cv/page.tsx                CV page (+ link to PDF)
  api/stats/route.ts         GitHub + npm stats (cached)

components/
  deck/                      3D layer
    DeckCanvas.tsx           R3F <Canvas> wrapper + lazy boundary
    DeckRig.tsx              scroll-driven camera controller
    Console3D.tsx            living terminal centerpiece
    RoutingGraph.tsx         hub + model nodes + edges
    ModelNode.tsx            single AI model node
    ParticleFlow.tsx         data particles along routes
    PostFX.tsx               bloom / CA / vignette / grain
  modules/                   per-section UI (2D overlay + 3D hooks)
    Hero.tsx  About.tsx  Work.tsx  Stack.tsx  Logs.tsx  Contact.tsx
  ui/                        reusable interface primitives
    MagneticButton.tsx  ScrambleText.tsx  Cursor.tsx  HUD.tsx
    BootScreen.tsx  Panel.tsx  StatBadge.tsx
  fallback/                  reduced-motion / mobile 2D variants

content/
  work/*.mdx                 project case studies
  logs/*.mdx                 blog posts

lib/
  content.ts                 MDX loading/parsing
  stats.ts                   GitHub + npm fetch + cache + fallback
  seo.ts                     metadata/OG helpers
  projects.ts                project registry (links, repo/npm ids)

stores/
  useDeck.ts                 zustand: active module, scroll, quality tier

public/assets/
  cv.pdf                     downloadable resume
  images/                    project thumbnails / OG images
```

---

## 8. Out of scope (YAGNI)

- No CMS/admin; content is MDX in-repo.
- No auth, no database, no i18n toggle (English only for v1).
- No analytics beyond optional Vercel defaults.
- No real-time backend; live stats are read-only cached fetches.

---

## 9. Success criteria

- Loads to an interactive, cinematic 3D deck on desktop; smooth 60fps target.
- Degrades cleanly on mobile and with `prefers-reduced-motion` (no broken layout,
  no jank, content fully readable).
- All six modules present with real content; live stats render (or fall back).
- `/work/[slug]`, `/logs/[slug]`, `/cv` reachable, indexable, shareable (OG).
- CV PDF downloadable.
- Lighthouse: accessibility ≥ 90; reasonable performance given the 3D budget.
