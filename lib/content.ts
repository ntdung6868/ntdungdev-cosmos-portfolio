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
    date: String(data.date ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content.trim(),
  };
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
