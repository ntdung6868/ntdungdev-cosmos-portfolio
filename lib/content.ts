import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ContentKind = "work" | "logs";

export type ContentEntry = {
  kind: ContentKind;
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  body: string;
};

function dirFor(kind: ContentKind): string {
  return path.join(process.cwd(), "content", kind);
}

function parseFile(kind: ContentKind, file: string): ContentEntry {
  const full = path.join(dirFor(kind), file);
  const raw = fs.readFileSync(full, "utf8");
  const { data, content } = matter(raw);
  return {
    kind,
    slug: String(data.slug ?? file.replace(/\.md$/, "")),
    title: String(data.title ?? "Untitled"),
    summary: String(data.summary ?? ""),
    date: normalizeDate(data.date),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content.trim(),
  };
}

/**
 * Coerce a frontmatter date to a stable ISO `YYYY-MM-DD`. YAML auto-parses
 * unquoted dates into JS Date objects, whose default String() is the ugly
 * "Mon May 18 2026 07:00:00 GMT+0700 (…)" — this normalizes that away.
 */
function normalizeDate(value: unknown): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
}

export function getAllContent(kind: ContentKind): ContentEntry[] {
  const dir = dirFor(kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseFile(kind, f))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getContentBySlug(
  kind: ContentKind,
  slug: string,
): ContentEntry | null {
  return getAllContent(kind).find((e) => e.slug === slug) ?? null;
}

/** Previous/next entries (by sorted order) for in-article navigation. */
export function getAdjacent(
  kind: ContentKind,
  slug: string,
): { prev: ContentEntry | null; next: ContentEntry | null } {
  const all = getAllContent(kind);
  const i = all.findIndex((e) => e.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? all[i - 1] : null,
    next: i < all.length - 1 ? all[i + 1] : null,
  };
}
