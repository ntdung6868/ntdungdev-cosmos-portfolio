import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig, pageMetadata } from "@/lib/seo";
import { projects } from "@/lib/projects";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = pageMetadata({
  title: "CV",
  description: `Curriculum vitae for ${siteConfig.name} — AI tooling & full-stack engineer.`,
  path: "/cv",
});

const EXPERIENCE = [
  {
    role: "AI Tooling & Full-Stack Engineer",
    org: "Independent / Open Source",
    period: "2023 – present",
    bullets: [
      "Published codex-cli-switcher (cxsw) and claude-account-switcher (csw) on npm — my own CLIs for switching AI coding backends and accounts.",
      "Contributed to CLIProxyAPI — a local gateway that wraps Gemini CLI, ChatGPT Codex, Claude Code, and Qwen behind one OpenAI/Gemini/Claude-compatible API.",
      "Contributed to 9router — routes Claude Code, Codex, Cursor, Cline & Copilot through a single local proxy.",
    ],
  },
  {
    role: "Full-Stack Developer",
    org: "Client Projects",
    period: "2021 – 2023",
    bullets: [
      "Built Social Comments Scraper: full-stack React app that harvests and structures social comments at scale (live demo deployed).",
      "Built an AI chatbot landing page and embeddable chat widget for a WordPress chatbot product.",
    ],
  },
];

const EDUCATION = [
  { degree: "B.Eng. Computer Science", school: "Vietnam", year: "2022" },
];

export default function CVPage() {
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <Link
        href="/#about"
        className="font-mono text-xs text-cyan hover:underline"
        data-cursor="pointer"
      >
        ← back to deck
      </Link>

      <header className="mt-10 border-b border-[var(--border)] pb-8">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          {siteConfig.name}
        </h1>
        <p className="mt-2 font-mono text-sm text-cyan">{siteConfig.role}</p>
        <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-ink/60">
          <a href={`mailto:${siteConfig.email}`} className="hover:text-cyan">
            {siteConfig.email}
          </a>
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            className="hover:text-cyan"
          >
            github/{siteConfig.handle}
          </a>
          <a
            href={siteConfig.npm}
            target="_blank"
            rel="noreferrer"
            className="hover:text-cyan"
          >
            npm/~{siteConfig.handle}
          </a>
        </div>
      </header>

      {/* Experience */}
      <section className="mt-10">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
          Experience
        </h2>
        <div className="mt-4 space-y-8">
          {EXPERIENCE.map((e) => (
            <div key={e.role}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display font-semibold text-ink">
                  {e.role}
                </span>
                <span className="font-mono text-xs text-muted">{e.period}</span>
              </div>
              <div className="font-mono text-xs text-cyan">{e.org}</div>
              <ul className="mt-2 space-y-1">
                {e.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex gap-2 text-sm leading-relaxed text-ink/75"
                  >
                    <span className="mt-1 shrink-0 text-term-green">▸</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="mt-12">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
          Open-Source Projects
        </h2>
        <div className="mt-4 space-y-3">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <div key={p.slug} className="flex items-baseline gap-3">
                <Link
                  href={`/work/${p.slug}`}
                  className="font-mono text-sm text-cyan hover:underline"
                  data-cursor="pointer"
                >
                  {p.title}
                </Link>
                <span className="text-sm text-ink/60">{p.tagline}</span>
              </div>
            ))}
        </div>
      </section>

      {/* Education */}
      <section className="mt-12">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
          Education
        </h2>
        <div className="mt-4 space-y-2">
          {EDUCATION.map((e) => (
            <div key={e.degree} className="flex flex-wrap items-baseline gap-3">
              <span className="font-display font-semibold text-ink">
                {e.degree}
              </span>
              <span className="text-sm text-ink/60">{e.school}</span>
              <span className="font-mono text-xs text-muted">{e.year}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Download CTA */}
      <div className="mt-14 flex gap-4">
        <MagneticButton href="/assets/cv.pdf" variant="ghost">
          download pdf ↓
        </MagneticButton>
      </div>
    </main>
  );
}
