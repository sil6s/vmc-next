import type { NextConfig } from "next";
import { retiredBlogRedirects } from "./src/data/blogRedirects";
import { locales } from "./src/lib/i18n";

const prefixedLocales = locales.filter((locale) => locale !== "en").join("|");

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
    // Site images and Sanity image URLs don't change in place, so keep each optimized
    // size for 31 days instead of re-encoding it every few hours.
    minimumCacheTTL: 2678400,
    // Fewer sizes means fewer resizes (Cloudflare Images Free includes 5,000 a month) and
    // more cache hits. 420 covers small phones; larger sizes cover high-density screens.
    deviceSizes: [420, 640, 828, 1080, 1200, 1920]
    // No remotePatterns on purpose: Sanity images are resized by Sanity's CDN (SiteImage),
    // so nobody can use /_next/image to resize outside images on this account's quota.
  },
  async headers() {
    return [
      {
        // Security + SEO headers for all public pages
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; upgrade-insecure-requests"
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      },
      {
        // Prevent indexing of admin/auth and online request routes
        source: "/(online-help)(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" }
        ]
      },
      // Long cache for static assets — production only. Turbopack dev chunk
      // filenames aren't content-hashed the way production build output is,
      // so caching them for a year in dev makes edits invisible until the
      // browser cache is manually cleared.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/(_next/static|images|favicon.png)(.*)",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
            }
          ]
        : [])
    ];
  },
  // Public pages live in app/[locale]/. English URLs have no prefix, so they are
  // rewritten to /en/... before routing; /es/, /fr/, /hi/ and /zh/ URLs match directly.
  // API routes, Next internals, metadata routes and files in /public are left alone.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en/" },
        {
          source: `/:path((?!(?:en|${prefixedLocales}|api|_next)(?:/|$))(?!.*\\.[a-zA-Z0-9]+$).*)`,
          destination: "/en/:path"
        }
      ]
    };
  },
  async redirects() {
    return [
      // /en/... only exists internally; send visitors to the unprefixed URL.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path+", destination: "/:path+/", permanent: true },
      // The embedded studio and admin dashboard were retired; content is edited in the hosted Sanity Studio.
      {
        source: "/studio/:path*",
        destination:
          process.env.SANITY_STUDIO_URL ||
          "https://www.sanity.io/@o16as6XUr/studio/u77ghhfbtjfpm8zpe99guvsx/veterinary-medical-center",
        permanent: false
      },
      { source: "/(dashboard|login|not-authorized)/:path*", destination: "/", permanent: false },
      // Retired blog posts (October 2026): permanent redirect to the closest new page.
      ...Object.entries(retiredBlogRedirects).flatMap(([slug, destination]) =>
        ["resources", "blog"].map((section) => ({
          source: `/${section}/${slug}/`,
          destination,
          permanent: true
        }))
      ),
      // Old URL patterns, redirected here instead of by pages so nothing renders per request.
      { source: "/blog/", destination: "/resources/", permanent: false },
      { source: "/blog/:slug/", destination: "/resources/:slug/", permanent: false },
      { source: "/veterinary-services/:slug/", destination: "/services/:slug/", permanent: true },
      {
        source: "/new-patient-registration-form/",
        destination: "/new-patients/",
        permanent: true
      },
      {
        source: "/service-item/:slug/",
        destination: "/services/:slug/",
        permanent: true
      },
      // Duplicate city pages merged into the main clinic pages (December 2026) so they
      // don't compete with each other in search; Newport East merged into Newport.
      ...[
        ["vet-fort-thomas-ky", "vet-in-fort-thomas-ky"],
        ["vet-independence-ky", "vet-in-independence-ky"],
        ["vet-near-newport-east-ky", "vet-near-newport-ky"]
      ].flatMap(([from, to]) => [
        { source: `/locations/${from}/`, destination: `/locations/${to}/`, permanent: true },
        {
          source: `/:locale(${prefixedLocales})/locations/${from}/`,
          destination: `/:locale/locations/${to}/`,
          permanent: true
        }
      ]),
      {
        source: "/locations/fort-thomas/",
        destination: "/locations/vet-in-fort-thomas-ky/",
        permanent: true
      },
      {
        source: "/locations/independence/",
        destination: "/locations/vet-in-independence-ky/",
        permanent: true
      },
      {
        source: "/vet-in-fort-thomas-ky/",
        destination: "/locations/vet-in-fort-thomas-ky/",
        permanent: true
      },
      {
        source: "/vet-in-independence-ky/",
        destination: "/locations/vet-in-independence-ky/",
        permanent: true
      },
      {
        source: "/vet-in-independence-ky-locally-owned-trusted-pet-care/",
        destination: "/locations/vet-in-independence-ky/",
        permanent: true
      },
      {
        source: "/online-vet-pharmacy/",
        destination: "/online-vet-pharmacy-northern-kentucky-cincinnati/",
        permanent: true
      },
      {
        source: "/veterinary-medical-center-contact/",
        destination: "/contact/",
        permanent: true
      },
      {
        source: "/first-vet-visit-northern-kentucky/",
        destination: "/new-patients/",
        permanent: true
      },
      {
        source: "/privacy/",
        destination: "/privacy-policy/",
        permanent: true
      },
      {
        source: "/live-chat/:location/",
        destination: "/online-help/:location/general/",
        permanent: true
      },
      {
        source: "/live-chat/:location/:request/",
        destination: "/online-help/:location/:request/",
        permanent: true
      },
      {
        source: "/online-help/:location/",
        destination: "/online-help/:location/general/",
        permanent: true
      }
    ];
  }
};

export default nextConfig;

// Gives `next dev` access to Cloudflare bindings (R2, images) through getCloudflareContext().
import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
