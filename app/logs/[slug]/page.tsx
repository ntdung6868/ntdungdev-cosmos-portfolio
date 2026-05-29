import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllContent, getContentBySlug } from "@/lib/content";
import { Markdown } from "@/components/ui/Markdown";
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

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <Link
        href="/#logs"
        className="font-mono text-xs text-cyan hover:underline"
        data-cursor="pointer"
      >
        ← back to deck
      </Link>
      <div className="mt-8 font-mono text-xs text-muted">{entry.date}</div>
      <article className="mt-2">
        <Markdown>{entry.body}</Markdown>
      </article>
    </main>
  );
}
