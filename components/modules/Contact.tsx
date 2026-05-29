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
