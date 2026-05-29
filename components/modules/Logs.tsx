import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { getAllContent } from "@/lib/content";

export function Logs() {
  const posts = getAllContent("logs");

  return (
    <section id="logs" data-module="logs" className="px-6 py-32">
      <div className="mx-auto max-w-4xl">
        <SectionHeading index="04 / logs" title="System logs" />
        <div className="overflow-hidden rounded-xl border border-[var(--border)] font-mono text-sm">
          {posts.map((post, i) => (
            <Reveal key={post.slug} variant="left" delay={i * 0.08}>
              <Link
                href={`/logs/${post.slug}`}
                data-cursor="pointer"
                className="group flex items-baseline gap-4 border-b border-[var(--border)] bg-surface/30 px-5 py-4 transition-colors last:border-0 hover:bg-surface/60"
              >
                <span className="text-term-green">
                  [{String(i + 1).padStart(2, "0")}]
                </span>
                <span className="text-muted tabular-nums">
                  {post.date.replace(/-/g, ".")}
                </span>
                <span className="flex-1 text-ink/85 transition-colors group-hover:text-cyan">
                  {post.title}
                </span>
                <span className="text-cyan transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
