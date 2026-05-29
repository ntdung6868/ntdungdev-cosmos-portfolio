import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAdjacent, getAllContent, getContentBySlug } from "@/lib/content";
import { Markdown } from "@/components/ui/Markdown";
import { ArticleNav } from "@/components/ui/ArticleNav";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllContent("logs").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getContentBySlug("logs", slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.title,
    description: entry.summary,
    path: `/logs/${slug}`,
  });
}

export default async function LogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getContentBySlug("logs", slug);
  if (!entry) notFound();
  const { prev, next } = getAdjacent("logs", slug);

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-28 md:py-32">
      <Link
        href="/#logs"
        className="group inline-flex items-center gap-2 font-mono text-xs text-cyan"
        data-cursor="pointer"
      >
        <span className="transition-transform group-hover:-translate-x-1">←</span>
        back to deck
      </Link>

      <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
        <span className="text-term-green">system log</span>
        <span className="text-muted/40">/</span>
        <span className="tabular-nums">{entry.date.replace(/-/g, ".")}</span>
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

      <div className="mt-8 h-px w-full bg-gradient-to-r from-term-green/40 via-[var(--border)] to-transparent" />

      <article className="mt-8">
        <Markdown>{entry.body}</Markdown>
      </article>

      <ArticleNav base="/logs" prev={prev} next={next} />
    </main>
  );
}
