"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const GROUPS: { label: string; items: string[] }[] = [
  { label: "languages", items: ["TypeScript", "Go", "Python", "PHP", "Shell"] },
  { label: "frontend", items: ["Next.js", "React", "Tailwind", "Three.js"] },
  { label: "backend & data", items: ["Node.js", "Prisma", "SQLite", "REST"] },
  {
    label: "ai & automation",
    items: ["AI Chatbots", "n8n", "AI Gateways", "OAuth"],
  },
  { label: "cms & sites", items: ["WordPress", "CRM", "Landing Pages", "SEO"] },
  { label: "infra", items: ["Docker", "Vercel", "Cron", "Webhooks"] },
];

export function Stack() {
  return (
    <section id="stack" data-module="stack" className="px-6 py-32">
      <div className="mx-auto max-w-5xl">
        <SectionHeading index="03 / stack" title="Toolkit" />
        <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {GROUPS.map((g, gi) => (
            <Reveal key={g.label} variant="up" delay={gi * 0.08}>
              <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan">
                <span className="h-1 w-1 rounded-full bg-cyan shadow-glow" />
                {g.label}
              </div>
              <div className="flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <span
                    key={it}
                    className="rounded-lg border border-[var(--border)] bg-surface/40 px-3 py-2 font-mono text-sm text-ink/80 transition-colors hover:border-cyan/40 hover:text-cyan"
                  >
                    {it}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
