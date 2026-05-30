import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAdjacent, getAllContent, getContentBySlug } from "@/lib/content";
import { getProject } from "@/lib/projects";
import { Markdown } from "@/components/ui/Markdown";
import { ArticleNav } from "@/components/ui/ArticleNav";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllContent("work").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getContentBySlug("work", slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.title,
    description: entry.summary,
    path: `/work/${slug}`,
  });
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getContentBySlug("work", slug);
  if (!entry) notFound();
  const project = getProject(slug);
  const { prev, next } = getAdjacent("work", slug);

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-28 md:py-32">
      <Link
        href="/#work"
        className="group inline-flex items-center gap-2 font-mono text-xs text-cyan"
        data-cursor="pointer"
      >
        <span className="transition-transform group-hover:-translate-x-1">←</span>
        back to deck
      </Link>

      {/* kicker */}
      <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
        <span className="text-cyan">case study</span>
        <span className="text-muted/40">/</span>
        <span className="tabular-nums">{entry.date.replace(/-/g, ".")}</span>
        {project?.role === "contributor" ? (
          <span className="rounded-full border border-amber/30 bg-amber/10 px-2 py-0.5 text-[10px] text-amber">
            contributor
          </span>
        ) : (
          project?.featured && (
            <span className="rounded-full bg-magenta/15 px-2 py-0.5 text-[10px] text-magenta">
              flagship
            </span>
          )
        )}
      </div>

      {entry.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {entry.tags.map((t) => (
            <span
              key={t}
              className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-muted"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 h-px w-full bg-gradient-to-r from-cyan/40 via-[var(--border)] to-transparent" />

      <article className="mt-8">
        <Markdown>{entry.body}</Markdown>
        {project && (
          <div className="mt-10 flex flex-wrap gap-4 font-mono text-sm">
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
                demo →
              </a>
            )}
          </div>
        )}
      </article>

      <ArticleNav base="/work" prev={prev} next={next} />
    </main>
  );
}
