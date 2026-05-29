import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllContent, getContentBySlug } from "@/lib/content";
import { getProject } from "@/lib/projects";
import { Markdown } from "@/components/ui/Markdown";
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

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-32">
      <Link
        href="/#work"
        className="font-mono text-xs text-cyan hover:underline"
        data-cursor="pointer"
      >
        ← back to deck
      </Link>
      <article className="mt-8">
        <Markdown>{entry.body}</Markdown>
        {project && (
          <div className="mt-10 flex gap-4 font-mono text-sm">
            <a href={project.links.github} target="_blank" rel="noreferrer" className="text-cyan hover:underline">
              github →
            </a>
            {project.links.npm && (
              <a href={project.links.npm} target="_blank" rel="noreferrer" className="text-cyan hover:underline">
                npm →
              </a>
            )}
          </div>
        )}
      </article>
    </main>
  );
}
