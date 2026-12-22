import { createHash } from "node:crypto";
import { getStaticPageTranslationDictionary } from "@/data/static-page-translations";
import { localizedClinicPaths, localizedPathPrefixes, localizedStaticPaths, type Locale } from "@/lib/i18n";

type TranslatedLocale = Exclude<Locale, "en">;

const scripts = new Map<TranslatedLocale, { source: string; version: string }>();

/**
 * Browser script that applies a language's saved dictionary to #main. It is served once
 * from /translations/<locale>.js (see app/translations) and cached by the browser, instead
 * of being repeated inside the HTML and router payload of every translated page.
 */
export function pageTranslatorScript(locale: TranslatedLocale) {
  const existing = scripts.get(locale);
  if (existing) return existing;

  // The script is not tied to a page, so it checks whether this path has a saved translation.
  const source = `(() => {
  const path = location.pathname.replace(/^\\/${locale}(?=\\/|$)/, "").replace(/\\/?$/, "/") || "/";
  if (!${JSON.stringify([...localizedStaticPaths, ...localizedClinicPaths])}.includes(path) && !${JSON.stringify(localizedPathPrefixes)}.some((prefix) => path.startsWith(prefix))) return;
  const dictionary = ${JSON.stringify(getStaticPageTranslationDictionary(locale))};
  const translate = () => {
    const root = document.querySelector("#main");
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      const original = node.textContent || "";
      const trimmed = original.trim();
      if (parent && trimmed && !parent.closest("script, style, [data-no-translate]")) {
        const replacement = dictionary[trimmed];
        if (replacement) node.textContent = original.replace(trimmed, replacement);
      }
      node = walker.nextNode();
    }
    root.querySelectorAll("[aria-label], [placeholder], [title]").forEach((element) => {
      ["aria-label", "placeholder", "title"].forEach((attribute) => {
        const original = element.getAttribute(attribute);
        const replacement = original && dictionary[original.trim()];
        if (replacement) element.setAttribute(attribute, replacement);
      });
    });
  };
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    translate();
    window.setTimeout(translate, 100);
    window.setTimeout(translate, 500);
  };
  if (document.readyState === "complete") start();
  else {
    document.addEventListener("DOMContentLoaded", start, { once: true });
    window.addEventListener("load", start, { once: true });
  }
})();
`;
  const script = { source, version: createHash("sha256").update(source).digest("hex").slice(0, 12) };
  scripts.set(locale, script);
  return script;
}
