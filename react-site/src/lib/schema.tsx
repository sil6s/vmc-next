import type { FAQ } from "@/data/faqs";
import type { LocationPage } from "@/data/locations";
import type { ServiceDetail } from "@/data/serviceHub";
import { absoluteUrl, canonicalUrl, site } from "@/data/site";
import { cleanSeoTitle } from "@/lib/metadata";
import type { PublicSettings } from "@/lib/settings/public";

/** Map pin and Google Business Profile link for a clinic, so search engines tie it to its Maps listing. */
export function clinicMapDetails(locationId: string) {
  const clinic = site.locations.find((location) => location.id === locationId);
  if (!clinic) return {};
  return {
    geo: { "@type": "GeoCoordinates", latitude: clinic.geo.latitude, longitude: clinic.geo.longitude },
    hasMap: clinic.googleBusinessUrl,
    sameAs: [clinic.googleBusinessUrl]
  };
}

/** One stable ID per clinic, so every page describes the same two clinics rather than new ones. */
export function clinicSchemaId(locationId: string) {
  const slug = locationId === "independence" ? "vet-in-independence-ky" : "vet-in-fort-thomas-ky";
  return `${absoluteUrl(`/locations/${slug}/`)}#location`;
}

export function organizationSchema(settings?: PublicSettings) {
  const locations = settings?.publicLocations || site.locations;
  const siteUrl = settings?.siteUrl || site.siteUrl;
  const primaryLocation = locations[0];
  const sameAs = settings?.seo.sameAsSocialLinks?.length
    ? settings.seo.sameAsSocialLinks
    : site.sameAs;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: site.name,
    url: siteUrl,
    email: site.email,
    logo: absoluteUrl("/apple-touch-icon.png"),
    image: absoluteUrl(site.socialImage),
    areaServed: [
      "Northern Kentucky",
      "Fort Thomas KY",
      "Independence KY",
      "Campbell County KY",
      "Kenton County KY",
      "Greater Cincinnati"
    ],
    ...(sameAs ? { sameAs } : {}),
    ...(primaryLocation
      ? {
          telephone: primaryLocation.tel,
          address: {
            "@type": "PostalAddress",
            streetAddress: primaryLocation.street,
            addressLocality: primaryLocation.city,
            addressRegion: primaryLocation.state,
            postalCode: primaryLocation.zip,
            addressCountry: "US"
          }
        }
      : {}),
    department: locations.map((location) => ({
      "@type": "VeterinaryCare",
      "@id": clinicSchemaId(location.id),
      name: `Veterinary Medical Center of ${location.name}`,
      telephone: location.tel,
      priceRange: "$$",
      url: `${siteUrl}/locations/${location.id === "fort-thomas" ? "vet-in-fort-thomas-ky" : "vet-in-independence-ky"}/`,
      address: {
      "@type": "PostalAddress",
      streetAddress: location.street,
      addressLocality: location.city,
      addressRegion: location.state,
      postalCode: location.zip,
      addressCountry: "US"
      },
      ...clinicMapDetails(location.id),
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "18:00"
        }
      ]
    }))
  };
}

export function websiteSchema(siteUrl = site.siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: site.name,
    url: siteUrl,
    publisher: {
      "@id": `${siteUrl}/#organization`
    }
  };
}

export function webpageSchema(path: string, name: string, description: string) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    name: cleanSeoTitle(name),
    description,
    url,
    isPartOf: {
      "@id": `${site.siteUrl}/#website`
    }
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path)
    }))
  };
}

export function faqSchema(faqs: FAQ[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };
}

export function serviceListSchema(items: { name: string; description: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: item.name,
        description: item.description,
        serviceType: "Veterinary care",
        areaServed: ["Northern Kentucky", "Fort Thomas KY", "Independence KY", "Greater Cincinnati"],
        url: absoluteUrl(item.path || "/services/"),
        provider: { "@id": `${site.siteUrl}/#organization` }
      }
    }))
  };
}

export function veterinaryServiceSchema(service: ServiceDetail, path: string, descriptionOverride?: string) {
  const url = absoluteUrl(path);
  const keywords = [
    service.focusKeyword,
    ...(service.secondaryKeywords || []),
    service.title,
    `${service.title} Northern Kentucky`,
    `${service.title} Fort Thomas KY`,
    `${service.title} Independence KY`
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    description: descriptionOverride || service.fullDescription || service.metaDescription || service.shortDescription,
    serviceType: "Veterinary care",
    category: service.serviceCategory,
    keywords,
    areaServed: service.locationRelevance.length ? service.locationRelevance : ["Northern Kentucky", "Fort Thomas KY", "Independence KY"],
    url,
    mainEntityOfPage: {
      "@id": `${url}#webpage`
    },
    audience: {
      "@type": "Audience",
      audienceType: "Pet owners"
    },
    provider: {
      "@id": `${site.siteUrl}/#organization`
    }
  };
}

export function locationVeterinaryCareSchema(location: LocationPage, path: string) {
  const officialName =
    location.shortName === "Fort Thomas"
      ? "Veterinary Medical Center of Fort Thomas"
      : "Veterinary Medical Center of Independence";

  return {
    "@context": "https://schema.org",
    "@type": "VeterinaryCare",
    "@id": `${absoluteUrl(path)}#location`,
    name: officialName,
    url: absoluteUrl(path),
    image: absoluteUrl(location.image),
    telephone: location.tel,
    parentOrganization: {
      "@id": `${site.siteUrl}/#organization`
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: location.address.split(",")[0],
      addressLocality: location.shortName,
      addressRegion: "KY",
      postalCode: location.shortName === "Fort Thomas" ? "41075" : "41051",
      addressCountry: "US"
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00"
      }
    ],
    areaServed: location.communities,
    ...clinicMapDetails(location.shortName === "Fort Thomas" ? "fort-thomas" : "independence")
  };
}

export function cityPageVeterinaryCareSchema(opts: {
  locationName: string;
  address: string;
  tel: string;
  phone: string;
  path: string;
  city: string;
  state: string;
}) {
  const { locationName, address, tel, path, city, state } = opts;
  const isIndependence = locationName === "Independence";
  const officialName = isIndependence
    ? "Veterinary Medical Center of Independence"
    : "Veterinary Medical Center of Fort Thomas";
  const zip = isIndependence ? "41051" : "41075";
  const streetAddress = address.split(",")[0];

  return {
    "@context": "https://schema.org",
    "@type": "VeterinaryCare",
    "@id": clinicSchemaId(isIndependence ? "independence" : "fort-thomas"),
    name: officialName,
    url: absoluteUrl(`/locations/${isIndependence ? "vet-in-independence-ky" : "vet-in-fort-thomas-ky"}/`),
    mainEntityOfPage: absoluteUrl(path),
    telephone: tel,
    parentOrganization: {
      "@id": `${site.siteUrl}/#organization`
    },
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: locationName,
      addressRegion: "KY",
      postalCode: zip,
      addressCountry: "US"
    },
    areaServed: { "@type": "City", name: city, containedInPlace: { "@type": "State", name: state } },
    ...clinicMapDetails(isIndependence ? "independence" : "fort-thomas"),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00"
      }
    ]
  };
}

export function personSchema(person: {
  name: string;
  jobTitle: string;
  path: string;
  image?: string;
  credentials?: string;
  description?: string;
  url?: string;
  alumniOf?: string[];
  knowsLanguage?: string[];
  knowsAbout?: string[];
  workLocationIds?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    ...(person.url ? { url: absoluteUrl(person.url) } : {}),
    ...(person.alumniOf?.length ? { alumniOf: person.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })) } : {}),
    ...(person.knowsLanguage?.length ? { knowsLanguage: person.knowsLanguage } : {}),
    ...(person.knowsAbout?.length ? { knowsAbout: person.knowsAbout } : {}),
    ...(person.workLocationIds?.length ? { workLocation: person.workLocationIds.map((id) => ({ "@id": id })) } : {}),
    "@id": `${absoluteUrl(person.path)}#${person.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    name: person.name,
    jobTitle: person.jobTitle,
    image: person.image,
    description: person.description,
    honorificSuffix: person.credentials,
    worksFor: {
      "@id": `${site.siteUrl}/#organization`
    }
  };
}

/** Authors/reviewers: the practice itself is an Organization; individuals are Persons with a profile URL. */
function personOrOrg(person?: { name?: string; slug?: string; credentials?: string }) {
  if (!person?.name || person.name === site.name || person.slug === "veterinary-medical-centers") {
    return { "@type": "Organization", "@id": `${site.siteUrl}/#organization`, name: site.name, url: site.siteUrl };
  }
  return {
    "@type": "Person",
    name: person.name,
    ...(person.credentials ? { honorificSuffix: person.credentials } : {}),
    ...(person.slug ? { url: absoluteUrl(`/resources/authors/${person.slug}/`) } : {}),
    worksFor: { "@id": `${site.siteUrl}/#organization` }
  };
}

export function articleSchema(post: {
  title: string;
  slug: string;
  date: string;
  updatedAt?: string;
  excerpt: string;
  featuredImage?: string;
  schemaImage?: string;
  canonicalUrl?: string;
  author?: { name?: string; slug?: string; credentials?: string };
  reviewedBy?: { name?: string; slug?: string; credentials?: string };
  /** Medical review date (only set after a genuine veterinary review). */
  lastReviewedAt?: string;
  category?: string;
  tags?: string[];
  /** Weekly content-review date (see src/lib/review-date.ts). */
  lastReviewed?: string;
  citations?: string[];
}) {
  const articleUrl = canonicalUrl(post.canonicalUrl || `/resources/${post.slug}/`);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: cleanSeoTitle(post.title),
    datePublished: post.date,
    dateModified: post.updatedAt || post.date,
    description: post.excerpt,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
      // A genuine medical review (named veterinarian + date) takes precedence over the weekly content review.
      ...(post.reviewedBy?.name && post.lastReviewedAt
        ? { lastReviewed: post.lastReviewedAt.slice(0, 10), reviewedBy: personOrOrg(post.reviewedBy) }
        : post.lastReviewed
          ? { lastReviewed: post.lastReviewed, reviewedBy: { "@type": "Organization", "@id": `${site.siteUrl}/#organization`, name: site.name } }
          : {})
    },
    ...(post.citations?.length ? { citation: post.citations } : {}),
    image: post.schemaImage || (post.featuredImage ? absoluteUrl(post.featuredImage) : undefined),
    articleSection: post.category,
    keywords: post.tags?.join(", "),
    author: personOrOrg(post.author),
    publisher: {
      "@type": "Organization",
      "@id": `${site.siteUrl}/#organization`,
      name: site.name,
      url: site.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/apple-touch-icon.png")
      }
    }
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
