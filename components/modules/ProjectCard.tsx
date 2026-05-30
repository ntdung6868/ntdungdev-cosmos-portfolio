"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Project } from "@/lib/projects";
import type { ProjectStats } from "@/lib/stats";
import { StatBadge } from "@/components/ui/StatBadge";

export function ProjectCard({
  project,
  stats,
  hasCaseStudy = false,
}: {
  project: Project;
  stats?: ProjectStats;
  /** true when a content/work/<slug>.md case study exists (server-computed) */
  hasCaseStudy?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Title destination: an internal case study if one exists, otherwise the
  // best external target (live demo preferred, else GitHub). Never a dead
  // /work/<slug> route — that was 404-ing for projects without a case study.
  const externalHref = project.links.demo ?? project.links.github ?? null;

  function tilt(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateZ(8px)`;
  }
  function reset() {
    if (ref.current)
      ref.current.style.transform =
        "perspective(900px) rotateY(0) rotateX(0) translateZ(0)";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
    >
      <div
        ref={ref}
        onMouseMove={tilt}
        onMouseLeave={reset}
        className="panel hud-corners group relative h-full overflow-hidden p-6 transition-[transform,box-shadow] duration-200 hover:border-cyan/30 hover:shadow-glow"
      >
        {/* hover sheen sweep */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyan/[0.07] to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        <div className="relative flex items-start justify-between gap-3">
          {hasCaseStudy ? (
            <Link
              href={`/work/${project.slug}`}
              className="font-display text-xl font-bold text-ink group-hover:text-cyan"
              data-cursor="pointer"
            >
              {project.title}
            </Link>
          ) : externalHref ? (
            <a
              href={externalHref}
              target="_blank"
              rel="noreferrer"
              className="font-display text-xl font-bold text-ink group-hover:text-cyan"
              data-cursor="pointer"
            >
              {project.title}
            </a>
          ) : (
            <span className="font-display text-xl font-bold text-ink">
              {project.title}
            </span>
          )}
          {project.role === "contributor" ? (
            <span className="rounded-full border border-amber/30 bg-amber/10 px-2 py-0.5 font-mono text-[10px] uppercase text-amber">
              contributor
            </span>
          ) : (
            project.featured && (
              <span className="rounded-full bg-magenta/15 px-2 py-0.5 font-mono text-[10px] uppercase text-magenta">
                flagship
              </span>
            )
          )}
        </div>

        <p className="relative mt-3 text-sm leading-relaxed text-ink/70">
          {project.tagline}
        </p>

        <div className="relative mt-4 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-muted"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="relative mt-5 border-t border-[var(--border)] pt-4">
          <StatBadge stats={stats} />
          <div className="mt-3 flex gap-4 font-mono text-xs">
            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noreferrer"
                className="text-cyan hover:underline"
                data-cursor="pointer"
              >
                github →
              </a>
            )}
            {project.links.npm && (
              <a
                href={project.links.npm}
                target="_blank"
                rel="noreferrer"
                className="text-cyan hover:underline"
                data-cursor="pointer"
              >
                npm →
              </a>
            )}
            {project.links.demo && (
              <a
                href={project.links.demo}
                target="_blank"
                rel="noreferrer"
                className="text-cyan hover:underline"
                data-cursor="pointer"
              >
                live ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
