import "./globals.css";
import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Inter } from "next/font/google";
import { Cursor } from "@/components/ui/Cursor";
import { HUD } from "@/components/ui/HUD";
import { BootScreen } from "@/components/ui/BootScreen";
import { Atmosphere } from "@/components/ui/Atmosphere";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { StatusRail } from "@/components/ui/StatusRail";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { siteConfig } from "@/lib/seo";

const description =
  "Full-stack, AI & automation engineer. AI chatbots, n8n automation, CRMs & dashboards, WordPress sites, and the developer tooling that routes AI (CLIProxyAPI, cxsw, csw).";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `${siteConfig.name} — ${siteConfig.role}`,
  description,
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${body.variable}`}>
      <body>
        <Atmosphere />
        <ScrollProgress />
        <BootScreen />
        <Cursor />
        <HUD />
        <StatusRail />
        {children}
        <CommandPalette />
      </body>
    </html>
  );
}
