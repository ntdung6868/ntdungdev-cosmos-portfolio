import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { marked } from "marked";
import type { Authorship, LocalizedText } from "@/content/portfolio";

const projectsDir = path.join(process.cwd(), "content", "projects");

export type ProjectMeta = {
  title: string;
  slug: string;
  summary: LocalizedText;
  tech: string[];
  url: string | null;
  github: string | null;
  year: number;
  featured: boolean;
  authorship: Authorship;
  role: string;
  status: string;
  impact: LocalizedText;
  highlight: LocalizedText;
  priority: number;
  visualTone: string;
};

export type ProjectContent = ProjectMeta & {
  content: string;
  html: string;
};

function localized(value: unknown): LocalizedText {
  if (typeof value === "object" && value && "en" in value && "vi" in value) {
    const record = value as Record<string, unknown>;
    return { en: String(record.en), vi: String(record.vi) };
  }
  const fallback = String(value ?? "");
  return { en: fallback, vi: fallback };
}

function nullableString(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  return value;
}

function parseProject(fileName: string): ProjectContent {
  const fullPath = path.join(projectsDir, fileName);
  const raw = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(raw);
  const data = parsed.data;
  const content = parsed.content.trim();

  return {
    title: String(data.title ?? "Untitled"),
    slug: String(data.slug ?? fileName.replace(/\.mdx$/, "")),
    summary: localized(data.summary),
    tech: Array.isArray(data.tech) ? data.tech.map(String) : [],
    url: nullableString(data.url),
    github: nullableString(data.github),
    year: Number(data.year ?? new Date().getFullYear()),
    featured: Boolean(data.featured),
    authorship: data.authorship === "contribution" ? "contribution" : "personal",
    role: String(data.role ?? (data.authorship === "contribution" ? "Contributor" : "Creator")),
    status: String(data.status ?? "Live / Active"),
    impact: localized(data.impact ?? data.summary),
    highlight: localized(data.highlight ?? data.summary),
    priority: Number(data.priority ?? 50),
    visualTone: String(data.visualTone ?? "cyan"),
    content,
    html: marked.parse(content, { async: false }) as string,
  };
}

export const getProjects = cache((): ProjectMeta[] => {
  return fs
    .readdirSync(projectsDir)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => parseProject(fileName))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.priority - b.priority || b.year - a.year || a.title.localeCompare(b.title))
    .map(({ content: _content, html: _html, ...meta }) => meta);
});

export const getProject = cache((slug: string): ProjectContent | undefined => {
  const fileName = fs
    .readdirSync(projectsDir)
    .find((entry) => entry.endsWith(".mdx") && parseProject(entry).slug === slug);

  return fileName ? parseProject(fileName) : undefined;
});
