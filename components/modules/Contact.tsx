"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/seo";

const CHANNELS = [
  { label: "email", href: `mailto:${siteConfig.email}`, primary: true },
  { label: "github", href: siteConfig.github },
  { label: "npm", href: siteConfig.npm },
  { label: "cv ↓", href: "/assets/cv.pdf" },
];

export function Contact() {
  return (
    <section id="contact" data-module="contact" className="px-6 py-32">
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeading
          index="05 / contact"
          title="Open an uplink"
          className="text-center"
        />
        <Reveal variant="scale">
          <div className="panel hud-corners group relative overflow-hidden p-8 text-left font-mono text-sm">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyan/[0.07] to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <div className="relative text-muted">ntdung@deck ~ %</div>
            <div className="relative mt-1">
              <span className="text-cyan">$</span> contact --send
            </div>
            <div className="relative mt-2 text-term-green">
              ready. choose a channel below ▋
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {CHANNELS.map((c, i) => (
            <Reveal key={c.label} variant="up" delay={0.1 + i * 0.08}>
              <MagneticButton href={c.href} variant={c.primary ? "primary" : "ghost"}>
                {c.label}
              </MagneticButton>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
