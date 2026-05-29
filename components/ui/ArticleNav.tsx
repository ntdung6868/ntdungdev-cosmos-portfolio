import Link from "next/link";
import type { ContentEntry } from "@/lib/content";

/**
 * Prev/next pager shown at the foot of a detail page. `base` is the route
 * prefix, e.g. "/work" or "/logs".
 */
export function ArticleNav({
  base,
  prev,
  next,
}: {
  base: string;
  prev: ContentEntry | null;
  next: ContentEntry | null;
}) {
  return (
    <nav className="mt-16 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-8">
      <div>
        {prev && (
          <Link
            href={`${base}/${prev.slug}`}
            data-cursor="pointer"
            className="group block rounded-lg border border-[var(--border)] p-4 transition-colors hover:border-cyan/40"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              ← prev
            </span>
            <span className="mt-1 block font-display text-sm text-ink/85 group-hover:text-cyan">
              {prev.title}
            </span>
          </Link>
        )}
      </div>
      <div className="text-right">
        {next && (
          <Link
            href={`${base}/${next.slug}`}
            data-cursor="pointer"
            className="group block rounded-lg border border-[var(--border)] p-4 transition-colors hover:border-cyan/40"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              next →
            </span>
            <span className="mt-1 block font-display text-sm text-ink/85 group-hover:text-cyan">
              {next.title}
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}
