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

// Runs synchronously before first paint (no-flash pattern): if this tab session
// has already played the boot sequence, mark <html> so CSS hides the boot
// overlay before it can render — killing the empty-boot flash on reload/nav.
const BOOT_FLAG_SCRIPT =
  "try{if(sessionStorage.getItem('deck-booted')==='1'){document.documentElement.setAttribute('data-booted','1')}}catch(e){}";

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${mono.variable} ${body.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: BOOT_FLAG_SCRIPT }} />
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
