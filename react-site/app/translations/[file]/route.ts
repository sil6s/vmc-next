import { isLocale, locales, type Locale } from "@/lib/i18n";
import { pageTranslatorScript } from "@/lib/page-translator-script";

// Built once per language at deploy time; see StaticPageTranslator.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.filter((locale) => locale !== "en").map((locale) => ({ file: `${locale}.js` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(/\.js$/, "");
  if (!isLocale(locale) || locale === "en") return new Response("Not found", { status: 404 });

  return new Response(pageTranslatorScript(locale as Exclude<Locale, "en">).source, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
