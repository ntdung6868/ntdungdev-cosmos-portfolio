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

## Follow-ups before launch

- Replace `public/assets/cv.pdf` with the real resume.
- Add a designed 1200×630 `public/assets/og.png`.
