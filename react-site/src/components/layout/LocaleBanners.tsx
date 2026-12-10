"use client";

import { usePathname } from "next/navigation";
import { isLocalizedStaticPath, pathWithoutLocale, type Locale } from "@/lib/i18n";
import { TranslationBanner } from "./TranslationBanner";
import { UnavailableTranslationBanner } from "./UnavailableTranslationBanner";

/**
 * Picks the translation banner from the current URL. This lives in a client
 * component so the shared layout can be pre-rendered without reading request headers.
 */
export function LocaleBanners({ locale }: { locale: Locale }) {
  const pathname = pathWithoutLocale(usePathname() || "/");

  if (locale === "en") return null;

  return isLocalizedStaticPath(pathname) ? (
    <TranslationBanner locale={locale} />
  ) : (
    <UnavailableTranslationBanner locale={locale} englishPath={pathname} />
  );
}
