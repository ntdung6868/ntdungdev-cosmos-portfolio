"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";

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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
