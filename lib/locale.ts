import { cookies, headers } from "next/headers";
import type { Locale } from "@/content/portfolio";
import { localeCookieName, normalizeLocale, t } from "@/lib/i18n";

export { localeCookieName, normalizeLocale, t };

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const cookieLocale = normalizeLocale(cookieStore.get(localeCookieName)?.value);
  if (cookieLocale) return cookieLocale;

  const headerStore = await headers();
  const browserLocale = normalizeLocale(headerStore.get("accept-language"));
  return browserLocale ?? "en";
}
