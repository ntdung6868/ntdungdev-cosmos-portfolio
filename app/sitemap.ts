import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";
import { getAllContent } from "@/lib/content";
import { projects } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;

  const workEntries = getAllContent("work").map((e) => ({
    url: `${base}/work/${e.slug}`,
    lastModified: e.date ? new Date(e.date) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const logEntries = getAllContent("logs").map((e) => ({
    url: `${base}/logs/${e.slug}`,
    lastModified: e.date ? new Date(e.date) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/cv`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...workEntries,
    ...logEntries,
  ];
}
