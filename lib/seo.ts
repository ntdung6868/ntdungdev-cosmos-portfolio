import type { Metadata } from "next";
import { siteIdentity } from "@/content/portfolio";

export const siteUrl = `https://${siteIdentity.domain}`;

export function createMetadata(input: {
  title: string;
  description: string;
  path?: string;
  image?: string;
}): Metadata {
  const url = `${siteUrl}${input.path ?? "/"}`;
  const title = input.title;
  const socialTitle = input.title.includes(siteIdentity.name)
    ? input.title
    : `${input.title} | ${siteIdentity.name}`;

  return {
    title,
    description: input.description,
    metadataBase: new URL(siteUrl),
    alternates: { canonical: input.path ?? "/" },
    openGraph: {
      title: socialTitle,
      description: input.description,
      url,
      siteName: `${siteIdentity.name} Portfolio`,
      type: "website",
      images: [{ url: input.image ?? "/icons/icon.svg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: input.description,
      images: [input.image ?? "/icons/icon.svg"],
    },
  };
}
