"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Panel } from "@/components/ui/Panel";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { TextReveal } from "@/components/ui/TextReveal";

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
        <Reveal variant="up">
          <Panel>
            <TextReveal
              className="text-lg leading-relaxed text-ink/85"
              text="I'm a full-stack engineer who builds across the whole AI & web stack — AI chatbots that talk to customers, n8n automations that run the busywork, CRMs and dashboards that run the business, custom WordPress sites for clients, and the developer tooling that routes AI under the hood."
              stagger={0.022}
            />

            <p className="mt-4 leading-relaxed text-ink/70">
              On the tooling side I publish my own CLIs on npm —{" "}
              <span className="text-cyan">cxsw</span> and{" "}
              <span className="text-cyan">csw</span>, for switching AI coding
              backends and accounts — and contribute to local AI gateways like{" "}
              <span className="text-cyan">CLIProxyAPI</span> and{" "}
              <span className="text-cyan">9router</span>. Around that I ship
              client work end to end: chatbot widgets, marketing sites, scrapers,
              and automation pipelines — front end down to the infra.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {STACK.map((s, i) => (
                <Reveal key={s} variant="scale" delay={i * 0.04}>
                  <span className="block rounded-full border border-[var(--border)] px-3 py-1 font-mono text-xs text-ink/70 transition-colors hover:border-cyan/40 hover:text-cyan">
                    {s}
                  </span>
                </Reveal>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <MagneticButton href="/cv">view cv</MagneticButton>
              <MagneticButton href="/assets/cv.pdf" variant="ghost">
                download pdf ↓
              </MagneticButton>
            </div>
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}
