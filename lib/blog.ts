import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { marked } from "marked";

const blogDir = path.join(process.cwd(), "content", "blog");

export type BlogPostMeta = {
  title: string;
  slug: string;
  description: string;
  keywords?: string;
  category?: string;
  tags: string[];
  featuredImage?: string;
  readTime?: number;
  author?: string;
  order: number;
};

export type BlogPost = BlogPostMeta & {
  content: string;
  html: string;
};

function coerceTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value.split(",").map((tag) => tag.trim()).filter(Boolean);
  return [];
}

function parsePost(fileName: string): BlogPost {
  const fullPath = path.join(blogDir, fileName);
  const raw = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(raw);
  const data = parsed.data;
  const order = Number.parseInt(fileName.slice(0, 2), 10) || 99;
  const content = parsed.content.trim();

  return {
    title: String(data.title ?? "Untitled"),
    slug: String(data.slug ?? fileName.replace(/\.md$/, "")),
    description: String(data.description ?? ""),
    keywords: data.keywords ? String(data.keywords) : undefined,
    category: data.category ? String(data.category) : undefined,
    tags: coerceTags(data.tags),
    featuredImage: data.featured_image ? `/assets/images/${String(data.featured_image)}` : undefined,
    readTime: data.read_time ? Number(data.read_time) : undefined,
    author: data.author ? String(data.author) : undefined,
    order,
    content,
    html: marked.parse(content, { async: false }) as string,
  };
}

export const getBlogPosts = cache((): BlogPostMeta[] => {
  return fs
    .readdirSync(blogDir)
    .filter((fileName) => fileName.endsWith(".md") && fileName !== "README.md")
    .map((fileName) => parsePost(fileName))
    .sort((a, b) => a.order - b.order)
    .map(({ content: _content, html: _html, ...meta }) => meta);
});

export const getBlogPost = cache((slug: string): BlogPost | undefined => {
  const fileName = fs
    .readdirSync(blogDir)
    .find((entry) => entry.endsWith(".md") && entry !== "README.md" && parsePost(entry).slug === slug);

  return fileName ? parsePost(fileName) : undefined;
});
