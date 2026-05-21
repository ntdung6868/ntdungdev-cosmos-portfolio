import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { PWARegister } from "@/components/layout/PWARegister";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SpaceshipCursor } from "@/components/layout/SpaceshipCursor";
import { getRequestLocale } from "@/lib/locale";
import { siteIdentity } from "@/content/portfolio";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const fontFallbackVariables = {
  "--font-display": chakraPetch.style.fontFamily,
  "--font-mono": jetBrainsMono.style.fontFamily,
  "--font-tech": jetBrainsMono.style.fontFamily,
} as CSSProperties;

export const metadata: Metadata = {
  title: {
    default: `${siteIdentity.name} | Cosmos Portfolio`,
    template: `%s | ${siteIdentity.name}`,
  },
  description: siteIdentity.tagline.en,
  applicationName: "ntdungdev",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#020617",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getRequestLocale();

  return (
    <html lang={locale}>
      <body className={`${inter.variable} ${jetBrainsMono.variable} ${chakraPetch.variable}`} style={fontFallbackVariables}>
        <LocaleProvider initialLocale={locale}>
          <PWARegister />
          <SpaceshipCursor />
          <SiteHeader />
          {children}
        </LocaleProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
