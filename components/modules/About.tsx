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
  "n8n",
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
            I&apos;m a full-stack engineer who builds across the whole AI &amp;
            web stack — AI chatbots that talk to customers, n8n automations that
            run the busywork, CRMs and dashboards that run the business, custom
            WordPress sites for clients, and the developer tooling that routes AI
            under the hood.
          </p>
          <p className="mt-4 leading-relaxed text-ink/70">
            My flagship is <span className="text-cyan">CLIProxyAPI</span>, a local
            gateway unifying Gemini, Codex, Claude, and Qwen behind one API, with
            CLIs like <span className="text-cyan">cxsw</span> and{" "}
            <span className="text-cyan">csw</span> on npm. Around it I ship
            client work: chatbot widgets, marketing sites, scrapers, and
            automation pipelines — front end to infra.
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
