import type { Locale } from "@/lib/i18n";
import { pageTranslatorScript } from "@/lib/page-translator-script";

/** Applies the saved, one-time LibreTranslate dictionary after page parsing. */
export function StaticPageTranslator({ locale }: { locale: Locale }) {
  if (locale === "en") return null;

  // The version changes with the dictionary, so the file itself can be cached for a year.
  const { version } = pageTranslatorScript(locale);
  return <script data-static-page-translator={locale} src={`/translations/${locale}.js?v=${version}`} defer />;
}
