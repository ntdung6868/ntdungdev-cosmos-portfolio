import type { Metadata } from "next";

export const siteConfig = {
  name: "Tri Dung Nguyen",
  handle: "ntdung6868",
  role: "Full-Stack · AI & Automation Engineer",
  tagline: "I build the tooling that routes AI.",
  url: "https://www.ntdungdev.id.vn",
  email: "ntdungdev73@gmail.com",
  github: "https://github.com/ntdung6868",
  npm: "https://www.npmjs.com/~ntdung6868",
  /** Rotating hero lines — the breadth beyond the AI-routing signature. */
  taglines: [
    "I build the tooling that routes AI.",
    "I ship AI chatbots that talk to your customers.",
    "I automate workflows end-to-end with n8n.",
    "I build CRMs, dashboards & full-stack web apps.",
    "I craft fast, custom WordPress sites for clients.",
  ],
  /** Capability domains shown as hero chips. */
  capabilities: [
    "AI Tooling",
    "AI Chatbots",
    "n8n Automation",
    "CRM & Dashboards",
    "WordPress",
    "Full-Stack Web",
  ],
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
