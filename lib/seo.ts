import type { Metadata } from "next";

export const siteConfig = {
  name: "Nguyễn Trí Dũng",
  handle: "ntdung6868",
  role: "AI Tooling & Full-Stack Engineer",
  tagline: "I build the tooling that routes AI.",
  url: "https://ntdung.dev",
  email: "ntdungdev73@gmail.com",
  github: "https://github.com/ntdung6868",
  npm: "https://www.npmjs.com/~ntdung6868",
} as const;

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const title = `${opts.title} · ${siteConfig.name}`;
  return {
    title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title,
      description: opts.description,
      url: opts.path,
      siteName: siteConfig.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: opts.description,
    },
  };
}
