import type { MetadataRoute } from "next";
import { locations } from "@/data/locations";
import { getCityPageSlugs } from "@/data/cityPages";
import { cityLandings } from "@/data/cityLandings";
import { site } from "@/data/site";
import { veterinarians } from "@/data/veterinarians";
import { guides } from "@/data/guides";
import { sitemapStaticRoutes } from "@/lib/routes";
import { isExactStructureLocalizedPath, localizedLanguageAlternates, locales, localizedHref } from "@/lib/i18n";
import { getBlogPosts } from "@/sanity/posts";
import { getServiceDetailSlugs } from "@/sanity/services";

function priority(route: string): number {
  if (route === "/") return 1.0;
  if (["/about/", "/services/", "/locations/", "/contact/", "/new-patients/"].includes(route)) return 0.9;
  if (route.startsWith("/locations/vet-in-")) return 0.85;
  if (route.startsWith("/services/")) return 0.8;
  if (route.startsWith("/locations/vet-")) return 0.75;
  if (route.startsWith("/resources/")) return 0.65;
  return 0.7;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, serviceSlugs] = await Promise.all([getBlogPosts(500), getServiceDetailSlugs()]);

  const citySlugs = Array.from(new Set([...getCityPageSlugs(), ...cityLandings.map((page) => page.slug)]));
  const cityRoutes = citySlugs.map((slug) => `/locations/${slug}/`);
  const locationRoutes = locations.map((location) => `/locations/${location.slug}/`);
  const serviceRoutes = serviceSlugs.map((slug) => `/services/${slug}/`);
  const teamRoutes = veterinarians.map((vet) => `/team/${vet.slug}/`);
  const guideRoutes = ["/guides/", ...guides.map((guide) => `/guides/${guide.slug}/`)];
  const resourceRoutes = posts.map((post) => `/resources/${post.slug}/`);

  const allRoutes = Array.from(new Set([
    ...sitemapStaticRoutes,
    ...teamRoutes,
    ...guideRoutes,
    ...locationRoutes,
    ...cityRoutes,
    ...serviceRoutes,
    ...resourceRoutes
  ]));

  const postLastModified = new Map(posts.map((post) => [`/resources/${post.slug}/`, post.updatedAt || post.date]));

  const absolute = (path: string) => new URL(path, site.siteUrl).toString();

  return allRoutes.flatMap((route) => {
    const entry = {
      ...(postLastModified.get(route) ? { lastModified: new Date(postLastModified.get(route)!) } : {}),
      changeFrequency: (route === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: priority(route)
    };
    // Translated pages get their own entries, each listing every language version,
    // so search engines find the Spanish, French, Hindi and Chinese pages directly.
    // Other pages in other languages are English copies that point search engines to
    // the English page, so they are left out.
    if (!isExactStructureLocalizedPath(route)) {
      return [{ url: absolute(route), ...entry }];
    }
    const languages = Object.fromEntries(
      Object.entries(localizedLanguageAlternates(route)).map(([lang, href]) => [lang, absolute(href)])
    );
    return locales.map((locale) => ({
      url: absolute(localizedHref(route, locale)),
      ...entry,
      ...(locale === "en" ? {} : { priority: Math.round(entry.priority * 0.8 * 100) / 100 }),
      alternates: { languages }
    }));
  });
}
