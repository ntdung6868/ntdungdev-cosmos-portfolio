import type { Locale, LocalizedText } from "@/content/portfolio";

export const locales = ["en", "vi"] as const;
export const localeCookieName = "portfolio_locale";

export function normalizeLocale(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const normalized = value.toLowerCase();
  if (normalized === "vi" || normalized.startsWith("vi-")) return "vi";
  if (normalized === "en" || normalized.startsWith("en-")) return "en";
  return null;
}

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en;
}
