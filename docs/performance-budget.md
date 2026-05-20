# Performance Budget

## Hard Product Targets

| Metric | Target |
|---|---:|
| LCP on simulated 4G | `< 2.5s` |
| Initial JS transferred before interaction | `< 1.2MB gzip` |
| Absolute initial JS ceiling | `< 2MB gzip` |
| Mid-range laptop FPS during exploration | `>= 50 FPS` |
| Mobile mode FPS target | `>= 30 FPS`, prefer `45 FPS` |
| Total blocking time | `< 200ms` |
| CLS | `< 0.05` |

The 2D classic route must be usable before the 3D cosmos finishes loading.

## Device Tiers

| Tier | Detection | Rendering Mode | Budget |
|---|---|---|---|
| Tier 0: fallback | No WebGL2, reduced motion, very low memory, or user-selected classic mode | 2D classic only | No Canvas, no 3D assets, PWA offline shell works |
| Tier 1: mobile/sub-tier | iOS 16+ Safari or Android Chrome, WebGL2 available | Simple cosmos | No postprocessing, gradient sky, DPR max `1.25`, max texture `1024px`, star instances max `1,500` |
| Tier 2: mid laptop | Last 2 Chrome/Safari/Firefox/Edge, discrete or capable integrated GPU | Standard cosmos | Selective bloom allowed, DPR max `1.5`, max texture `2048px`, star instances max `5,000`, FPS `>= 50` |
| Tier 3: high desktop | Strong GPU and stable FPS after warmup | Enhanced cosmos | Bloom/god rays allowed, DPR max `2`, max texture `2048px`, star instances max `10,000`, FPS `>= 60` |

Mobile rule: postprocessing is disabled entirely, not reduced.

## JavaScript Budgets

| Chunk | Target |
|---|---:|
| App shell, layout, language toggle, classic mode | `<= 250KB gzip` |
| Route content and MDX renderer for initial route | `<= 180KB gzip` |
| Zustand and shared UI state | `<= 25KB gzip` |
| Cosmos bootstrap client island | `<= 250KB gzip` |
| three.js + React Three Fiber + drei async chunk | `<= 850KB gzip` |
| postprocessing async desktop-only chunk | `<= 180KB gzip` |
| Total first interactive load | `<= 1.2MB gzip` |
| Hard ceiling after cosmos starts | `< 2MB gzip` |

Implementation rules:

- Dynamically import the entire cosmos experience.
- Do not import postprocessing on mobile or fallback mode.
- Keep blog listing and blog article rendering outside the initial home route bundle.
- Use bundle analyzer in CI before production deployment.

## Asset Budgets

| Asset Type | Target |
|---|---:|
| Initial poster/fallback image | `<= 180KB AVIF/WebP` |
| Identity core GLB | `<= 450KB gzip/brotli transfer` |
| Initial star/nebula data | `<= 120KB` |
| Individual primary section model | `<= 700KB` |
| Individual personal project model | `<= 1MB` |
| Contribution asteroid model | `<= 300KB` |
| KTX2 texture per object | `<= 512KB`, lower on mobile |
| Total assets loaded before first focus | `<= 1.5MB` |

Asset rules:

- Use GLB with Meshopt by default.
- Use Draco only when geometry savings justify decode cost.
- Convert large textures to KTX2/Basis.
- Export high, medium, and low LODs for the identity core, projects station, and major planets.
- Lazy-load project models after the projects station appears or during idle time.
- Use Sketchfab CC0, Poly Haven, and Quaternius assets only with license recorded next to the asset manifest.
- Custom Blender is reserved for the central identity core/sun in v1.

## Rendering Budgets

| System | Budget |
|---|---:|
| Draw calls on mobile | `< 90` |
| Draw calls on mid laptop | `< 180` |
| Active lights | `<= 3`, prefer baked/emissive materials |
| Raycast targets | Simplified invisible hit meshes only |
| Animation loop | Render continuously only during intro, tour, free-fly, hover, or active animation |
| Starfield | Instanced points or merged buffer geometry, no individual star meshes |
| Nebula | Desktop shader or billboard layers; mobile gradient sky |

## PWA And Offline Budget

The PWA shell must cache:

- `/`
- `/about`
- `/projects`
- `/experience`
- `/blog`
- `/contact`
- CSS and app shell JS needed for 2D classic mode
- Fallback images required by the classic mode

Do not precache heavy GLB/KTX2 assets in v1. Cache them opportunistically after first successful load.

## Monitoring And Release Gates

Before production release:

- Lighthouse mobile performance score: `>= 90` for classic mode.
- Lighthouse mobile performance score: `>= 80` for cosmos-enabled home after warm cache.
- Vercel Speed Insights enabled.
- Vercel Analytics enabled.
- No GA4 or third-party trackers.
- Playwright visual checks cover home, `/projects`, one personal project, one contribution, and `/contact`.
- FPS smoke test records at least 30 seconds of intro/tour/free-fly on Tier 1 and Tier 2 devices.
