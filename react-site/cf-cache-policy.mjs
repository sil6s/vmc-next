// Edge caching rules for cf-worker.js, kept separate so they can be tested without a build.

const HOUR = 3600;
const WEEK = 604800;

const IMAGE_CACHE_CONTROL = `public, max-age=${WEEK}, stale-while-revalidate=86400`;

// OpenNext sends "s-maxage", which forbids Cloudflare from serving a stale copy while it
// refreshes. Cloudflare-CDN-Cache-Control uses max-age instead, so visitors always get the
// cached page and a slow or failed refresh is never visible to them.
const edgePolicy = (seconds) =>
  `public, max-age=${seconds}, stale-while-revalidate=${WEEK}, stale-if-error=${WEEK}`;
const FRESH_PAGE = edgePolicy(HOUR);
// OpenNext is rebuilding this page in the background: check back soon for the new copy.
const STALE_PAGE = edgePolicy(300);
const NOT_FOUND = "public, max-age=300";
const PERMANENT_REDIRECT = "public, max-age=86400";

// Vulnerability scanners probing for software this site does not run.
const SCANNER_PATH =
  /\.(?:php\d?|aspx?|jsp|cgi|sql|bak)(?:\/|$)|^\/(?:wp-(?:admin|includes|json|login)|\.(?:env|git|aws|ssh|svn|htaccess)|cgi-bin|phpmyadmin|xmlrpc)/i;

/** A tiny cached 404 for scanner paths, or undefined for every other path. */
export function scannerResponse(url) {
  if (!SCANNER_PATH.test(url.pathname)) return undefined;
  return new Response("Not found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" }
  });
}

export function withEdgeCaching(request, url, response) {
  const headers = new Headers(response.headers);
  const cacheControl = headers.get("Cache-Control") || "";
  const state = headers.get("x-opennext-cache") || headers.get("x-nextjs-cache");
  // Pages say "s-maxage"; the sitemap, robots.txt and manifest say "max-age=0" but are
  // built the same way. Files that set their own lifetime (translations) keep it.
  const isPrerendered = cacheControl.includes("s-maxage") || (Boolean(state) && cacheControl.includes("max-age=0"));
  const isRead = request.method === "GET" || request.method === "HEAD";

  if (isRead && !headers.has("Set-Cookie")) {
    if (url.pathname.startsWith("/_next/image")) {
      // OpenNext sends no Cache-Control for resized /images/* files.
      if (response.ok && !cacheControl) headers.set("Cache-Control", IMAGE_CACHE_CONTROL);
    } else if (response.ok && isPrerendered) {
      headers.set("Cloudflare-CDN-Cache-Control", state === "STALE" ? STALE_PAGE : FRESH_PAGE);
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    } else if (response.status === 308 && !cacheControl) {
      headers.set("Cloudflare-CDN-Cache-Control", PERMANENT_REDIRECT);
    } else if (response.status === 404 && !url.pathname.startsWith("/api/")) {
      headers.set("Cloudflare-CDN-Cache-Control", NOT_FOUND);
    }
  }

  // Preview deployments are copies of the site; keep them out of search results.
  if (url.hostname.endsWith(".workers.dev")) headers.set("X-Robots-Tag", "noindex, nofollow");

  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
