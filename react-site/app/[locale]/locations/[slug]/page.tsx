import type { Metadata } from "next";
import Image from "@/components/ui/SiteImage";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";
import { prebuiltSlugsForLocale } from "@/lib/i18n";
import { BadgeCheck, Building2, Car, CheckCircle, Clock, ExternalLink, Heart, HeartHandshake, HeartPulse, MapPin, MessageSquareText, Navigation, Phone, ShieldCheck, Sparkles, Star, Stethoscope, PawPrint, UsersRound } from "lucide-react";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CTASection } from "@/components/sections/CTASection";
import { FAQSection } from "@/components/sections/FAQSection";
import { pawstimonials } from "@/components/sections/HomeTestimonials";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { locations, getLocation } from "@/data/locations";
import { getCityPage, getCityPageSlugs } from "@/data/cityPages";
import { cityLandings, getCityLanding } from "@/data/cityLandings";
import { CityLandingPage } from "@/components/sections/CityLandingPage";
import { ClinicLocationPage } from "@/components/sections/ClinicLocationPage";
import { getClinicPage } from "@/data/clinicPages";
import type { CityPage } from "@/data/cityPages";
import { serviceHubServices } from "@/data/serviceHub";
import { absoluteUrl, site } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import { pageMetadata } from "@/lib/metadata";
import { onlineHelpPath, type OnlineHelpLocationSlug } from "@/lib/online-help";
import { getPublicSettings } from "@/lib/settings/public";
import { breadcrumbSchema, cityPageVeterinaryCareSchema, faqSchema, JsonLd, locationVeterinaryCareSchema, personSchema, serviceListSchema, webpageSchema } from "@/lib/schema";

type Params = { params: Promise<{ slug: string }> };

const serviceLinks = [
  "pet-wellness-exams",
  "dog-cat-vaccinations",
  "puppy-kitten-care",
  "sick-pet-visits",
  "pet-dental-care",
  "senior-pet-care"
];

const firstVisitSteps = [
  ["Request an appointment", "Call the clinic, send a message, or use the online appointment request."],
  ["Complete new patient forms", "Share your contact info, pet details, prior clinic, and visit goals before you arrive."],
  ["Bring prior veterinary records", "Vaccine history, medications, lab results, and adoption paperwork all help."],
  ["Share your pet's history and concerns", "Tell us what changed, what worries you, and what you want the visit to accomplish."],
  ["Meet with the veterinary team", "Your veterinarian examines your pet, explains findings, and answers questions."],
  ["Leave with a clear care plan", "You leave with practical guidance, follow-up timing, and a clear plan for your pet."]
];

const carePhilosophy = [
  ["Listening comes first", "Every visit starts with hearing your concerns before we start looking for answers.", MessageSquareText],
  ["One team, not a rotation", "The same familiar faces see your pet over time, so changes are easier to notice and explain.", UsersRound],
  ["Locally owned, locally decided", "Care decisions are made here, by people who know your pet, not a distant corporate office.", Building2],
  ["Clear next steps, always", "You leave knowing what we found, why it matters, and what to do next.", BadgeCheck]
] as const;

function renderHeadlineAccent(headline: string, accent: string) {
  const index = headline.indexOf(accent);
  if (index === -1) return headline;
  return (
    <>
      {headline.slice(0, index)}
      <em>{accent}</em>
      {headline.slice(index + accent.length)}
    </>
  );
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const { locale } = params;
  const locationSlugs = locations.map((location) => location.slug);
  // vet-near-cincinnati-oh has its own dedicated page in app/locations/vet-near-cincinnati-oh/.
  const landingSlugs = cityLandings.map((page) => page.slug);
  const citySlugs = getCityPageSlugs()
    .filter((slug) => slug !== "vet-near-cincinnati-oh" && !landingSlugs.includes(slug));
  return prebuiltSlugsForLocale(locale, [...locationSlugs, ...landingSlugs, ...citySlugs], (slug) => `/locations/${slug}/`);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const location = getLocation(slug);
  if (location) {
    const clinicPage = getClinicPage(location.slug);
    return pageMetadata({ ...(clinicPage?.seo || location.seo), path: `/locations/${location.slug}/`, image: location.image });
  }
  const landing = getCityLanding(slug);
  if (landing) {
    return pageMetadata({ ...landing.seo, path: `/locations/${landing.slug}/` });
  }
  const cityPage = getCityPage(slug);
  if (cityPage) {
    return pageMetadata({
      title: cityPage.seo.title,
      description: cityPage.seo.description,
      path: `${cityPage.canonicalPath}/`
    });
  }
  return {};
}

const ONLINE_HELP_LOCATION_SLUGS: Record<string, OnlineHelpLocationSlug> = {
  "vet-in-fort-thomas-ky": "fort-thomas",
  "vet-in-independence-ky": "independence"
};

// ── City SEO page service slugs ──────────────────────────────────────────────
const citySeoServiceSlugs = [
  "pet-wellness-exams",
  "dog-cat-vaccinations",
  "puppy-kitten-care",
  "senior-pet-care",
  "sick-pet-visits",
  "pet-dental-care",
  "spay-neuter-surgery",
  "soft-tissue-surgery",
  "veterinary-diagnostics",
  "microchipping"
];

const googleReviewUrls: Record<string, string> = {
  "Fort Thomas": "https://www.google.com/search?q=Veterinary+Medical+Centers+Fort+Thomas+KY+reviews",
  Independence: "https://www.google.com/search?q=Veterinary+Medical+Centers+Independence+KY+reviews"
};

const heroImages: Record<string, string> = {
  "Fort Thomas": "/images/fort-thomas-clinic.jpg",
  Independence: "/images/independence-clinic.jpg"
};

async function CityPageView({ cityPage }: { cityPage: CityPage }) {
  const services = citySeoServiceSlugs
    .map((s) => serviceHubServices.find((svc) => svc.slug === s))
    .filter((s): s is (typeof serviceHubServices)[number] => Boolean(s));

  const path = `${cityPage.canonicalPath}/`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations/" },
    { name: cityPage.h1, path }
  ];

  const reviewUrl = googleReviewUrls[cityPage.nearest.location] ?? googleReviewUrls["Fort Thomas"];
  const leaveReviewUrl = cityPage.nearest.location === "Independence"
    ? "https://g.page/r/VMCIndependence/review"
    : "https://g.page/r/VMCFortThomas/review";

  const locationLabel = cityPage.nearest.location === "Independence" ? "Independence" : "Fort Thomas";
  const heroImage = heroImages[cityPage.nearest.location] ?? "/images/northern-kentucky-vet-hero.jpg";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cityPage.nearest.address)}`;

  return (
    <>
      {/* ── Hero ── */}
      <section className="location-hero">
        <Container>
          <div className="location-hero-grid">
            <div className="location-hero-copy">
              <p className="eyebrow">Veterinary Medical Centers</p>
              <h1>{cityPage.h1}</h1>
              <p>{cityPage.introParagraph}</p>
              <div className="hero-actions">
                <Button href="/book-appointment/">Request an Appointment</Button>
                <Button href={`tel:${cityPage.nearest.tel}`} variant="ghost">
                  Call {locationLabel}
                </Button>
              </div>
              <div className="location-chip-row">
                <span>Dogs &amp; cats</span>
                <span>Locally owned</span>
                <span>New patients welcome</span>
                {cityPage.nearest.miles > 0 && <span>~{cityPage.nearest.miles} mi away</span>}
              </div>
            </div>
            <div className="location-hero-media">
              <Image
                src={heroImage}
                alt={`Veterinary Medical Centers — serving ${cityPage.city}, ${cityPage.state}`}
                width={1100}
                height={740}
                sizes="(max-width: 900px) 100vw, 48vw"
                priority
              />
              <div className="location-hero-card">
                <strong>VMC {locationLabel}</strong>
                <span>{cityPage.nearest.address}</span>
                <a href={`tel:${cityPage.nearest.tel}`}>{cityPage.nearest.phone}</a>
                {cityPage.nearest.miles > 0 && <small>About {cityPage.nearest.miles} miles away</small>}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Breadcrumbs items={crumbs.map((c) => ({ label: c.name, href: c.path }))} />

      {/* ── Vet care near city ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-about">
            <p className="eyebrow">Veterinary Care Near {cityPage.city}</p>
            <h2>{cityPage.vetCareSection.heading}</h2>
            <p>{cityPage.vetCareSection.body}</p>
            <div className="hero-actions" style={{ marginTop: "24px" }}>
              <Button href="/book-appointment/">Request an Appointment</Button>
              <Button href={`tel:${cityPage.nearest.tel}`} variant="ghost">Call {locationLabel}</Button>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Cincinnati angle ── */}
      {cityPage.cincinnatAngle && (
        <section className="location-section location-section-cream">
          <Container>
            <div className="location-cincinnati-cta">
              <div className="location-cincinnati-copy">
                <p className="eyebrow">Easier Than Downtown Cincinnati</p>
                <h2>A Northern Kentucky option just across the river</h2>
                <p>{cityPage.cincinnatAngle}</p>
                <div className="location-cincinnati-tip">
                  <Navigation aria-hidden="true" size={16} />
                  <span>I-471 North → Exit 5 (Memorial Parkway) → on-site parking</span>
                </div>
                <div className="hero-actions">
                  <Button href="/book-appointment/">Book an Appointment</Button>
                  <Button href={mapsUrl} variant="ghost">Get Directions</Button>
                </div>
              </div>
              <aside className="location-cincinnati-card">
                <Sparkles aria-hidden="true" size={24} />
                <h3>Why Fort Thomas?</h3>
                <ul>
                  <li><CheckCircle aria-hidden="true" size={15} /> On-site parking — no meters</li>
                  <li><CheckCircle aria-hidden="true" size={15} /> ~10 minutes from downtown Cincinnati</li>
                  <li><CheckCircle aria-hidden="true" size={15} /> Off I-471 N, Exit 5 — easy in and out</li>
                  <li><CheckCircle aria-hidden="true" size={15} /> Locally owned, not a corporate chain</li>
                  <li><CheckCircle aria-hidden="true" size={15} /> Dogs and cats of all ages welcome</li>
                </ul>
              </aside>
            </div>
          </Container>
        </section>
      )}

      {/* ── Services ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Veterinary Services</p>
            <h2>Dog and cat services available near {cityPage.city}</h2>
            <p>Full-service care for dogs and cats — from wellness visits and vaccines to dental care, diagnostics, surgery, and senior pet support.</p>
          </div>
          <div className="location-service-grid">
            {services.map((service) => (
              <article className="location-service-card" key={service.slug}>
                <Stethoscope aria-hidden="true" size={20} />
                <h3>{service.title}</h3>
                <p>{service.shortDescription}</p>
                <Link href={`/services/${service.slug}/`}>{service.cta}</Link>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Local context ── */}
      <section className="location-section location-section-cream">
        <Container>
          <div className="location-about">
            <p className="eyebrow">Local Care</p>
            <h2>{cityPage.localSection.heading}</h2>
            <p>{cityPage.localSection.body}</p>
          </div>
        </Container>
      </section>

      {/* ── Why VMC ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Why VMC</p>
            <h2>Why pet owners near {cityPage.city} choose Veterinary Medical Centers</h2>
          </div>
          <div className="location-card-grid">
            {cityPage.whyChoosePoints.map((point) => (
              <article className="location-benefit-card" key={point}>
                <PawPrint aria-hidden="true" size={22} />
                <h3>{point}</h3>
              </article>
            ))}
          </div>
          <div className="hero-actions location-timeline-actions">
            <Button href="/book-appointment/">Request an Appointment</Button>
            <Button href="/new-patients/" variant="ghost">New Patient Information</Button>
          </div>
        </Container>
      </section>

      {/* ── Pawstimonials ── */}
      <section className="location-section location-section-cream">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Pawstimonials</p>
            <h2>Pawstimonials from pets and their people</h2>
            <p>{cityPage.fallbackCopy}</p>
          </div>
          <div className="location-review-grid">
            {testimonials.slice(0, 3).map((review) => (
              <article className="location-review-card" key={review.name}>
                <div className="location-review-stars" role="img" aria-label="Five star rating">
                  {[...Array(5)].map((_, i) => <Star key={i} aria-hidden="true" size={15} />)}
                </div>
                <p>{review.text}</p>
                <footer>
                  <strong>{review.name}</strong>
                  <span>{review.location}</span>
                </footer>
              </article>
            ))}
          </div>
          <div className="hero-actions location-timeline-actions">
            <a className="btn btn-ghost" href={reviewUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" size={15} />
              Read Google Reviews
            </a>
            <a className="btn btn-ghost" href={leaveReviewUrl} target="_blank" rel="noopener noreferrer">
              Leave a Review
            </a>
          </div>
        </Container>
      </section>

      {/* ── FAQs ── */}
      <FAQSection faqs={cityPage.faqs} title={`Common questions about vet care near ${cityPage.city}`} />

      {/* ── CTA ── */}
      <CTASection
        title={`Ready to schedule care near ${cityPage.city}?`}
        body={`Call our ${locationLabel} team, request an appointment online, or complete your new patient form before your first visit.`}
        primary={{ label: "Request an Appointment", href: "/book-appointment/" }}
        secondary={{ label: "New Patient Information", href: "/new-patients/" }}
      />

      <JsonLd
        data={[
          webpageSchema(path, cityPage.seo.title, cityPage.seo.description),
          cityPageVeterinaryCareSchema({
            locationName: cityPage.nearest.location,
            address: cityPage.nearest.address,
            tel: cityPage.nearest.tel,
            phone: cityPage.nearest.phone,
            path,
            city: cityPage.city,
            state: cityPage.state
          }),
          breadcrumbSchema(crumbs),
          faqSchema(cityPage.faqs)
        ]}
      />
    </>
  );
}

export default async function LocationPage({ params }: Params) {
  const { slug } = await params;
  const location = getLocation(slug);
  if (!location) {
    const landing = getCityLanding(slug);
    if (landing) return <CityLandingPage page={landing} />;
    const cityPage = getCityPage(slug);
    if (!cityPage) notFound();
    return <CityPageView cityPage={cityPage} />;
  }

  const onlineHelpLocationSlug = ONLINE_HELP_LOCATION_SLUGS[location.slug];
  const settings = await getPublicSettings();
  const siteLocation =
    settings.publicLocations.find((item) => item.name === location.shortName) ||
    site.locations.find((item) => item.name === location.shortName) ||
    site.locations[0];
  const clinicPage = getClinicPage(location.slug);
  if (clinicPage) {
    return <ClinicLocationPage page={clinicPage} location={location} publicLocation={siteLocation} />;
  }
  const relatedLocation = locations.find((item) => item.slug === location.crossLinkSlug);
  const locationServices = serviceLinks
    .map((serviceSlug) => serviceHubServices.find((service) => service.slug === serviceSlug))
    .filter((service): service is (typeof serviceHubServices)[number] => Boolean(service));
  const scopedTestimonials = testimonials.filter((review) => review.location.startsWith(location.shortName));
  const generalTestimonials = testimonials.filter(
    (review) => !review.location.startsWith("Fort Thomas") && !review.location.startsWith("Independence")
  );
  const locationTestimonials = [...scopedTestimonials, ...generalTestimonials].slice(0, 3);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations/" },
    { name: location.title, path: `/locations/${location.slug}/` }
  ];

  return (
    <>
      {/* ── Hero ── */}
      <section className="location-hero">
        <Container>
          <div className="location-hero-grid">
            <div className="location-hero-copy">
              <p className="eyebrow">Veterinary Medical Centers of {location.shortName}</p>
              <h1>{renderHeadlineAccent(location.h1, `${location.shortName} KY`)}</h1>
              <p>{location.heroBody}</p>
              <div className="hero-actions">
                <Button href="/book-appointment/">Book Appointment</Button>
                <Button href="#meet-the-team" variant="ghost">Meet Dr. Baker &amp; the Team</Button>
              </div>
            </div>
            <div className="location-hero-media">
              <Image
                src={location.image}
                alt={location.imageAlt}
                width={1100}
                height={740}
                sizes="(max-width: 900px) 100vw, 48vw"
                priority
              />
              <div className="location-hero-card">
                <strong>{location.shortName}</strong>
                <span>{location.address}</span>
                <a href={`tel:${location.tel}`}>{location.phone}</a>
                <small>{siteLocation.hours[0]}</small>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Breadcrumbs items={crumbs.map((item) => ({ label: item.name, href: item.path }))} />

      {/* ── About This Location ── */}
      <section className="location-section location-section-white location-intro-section">
        <Container>
          <div className="city-story-grid">
            <div className="location-about">
              <p className="eyebrow">{location.keyword}</p>
              <h2>{location.introHeading}</h2>
              {location.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <div className="location-story-reassurance">
                <HeartHandshake aria-hidden="true" size={16} />
                <span>New here? That&rsquo;s okay. We&rsquo;ll help you know what to bring and what to expect.</span>
              </div>
              <div className="location-story-benefits">
                <span><Building2 aria-hidden="true" size={15} /> Locally owned</span>
                <span><Heart aria-hidden="true" size={15} /> Caring for {location.shortName} families</span>
                <span><PawPrint aria-hidden="true" size={15} /> Dogs and cats welcomed by name</span>
              </div>
            </div>
            {location.cityImage && (
              <div className="city-story-media">
                <Image
                  src={location.cityImage}
                  alt={location.cityImageAlt || `${location.shortName}, Kentucky`}
                  fill
                  sizes="(max-width: 860px) 100vw, 42vw"
                />
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* ── Meet the Doctor ── */}
      <section className="location-section location-section-cream" id="meet-the-team">
        <Container>
          <div className="doctor-spotlight">
            <div
              className={location.doctorImage ? "doctor-spotlight-media" : "doctor-spotlight-media doctor-spotlight-media-placeholder"}
              aria-hidden={location.doctorImage ? undefined : "true"}
            >
              {location.doctorImage ? (
                <Image
                  src={location.doctorImage}
                  alt={location.doctorImageAlt || location.personalStoryHeading}
                  fill
                  sizes="(max-width: 860px) 100vw, 38vw"
                />
              ) : (
                <PawPrint size={48} />
              )}
            </div>
            <div className="doctor-spotlight-copy">
              <p className="eyebrow">Meet the Team</p>
              <h2>{location.personalStoryHeading}</h2>
              {location.personalStory.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {location.doctorQuote && (
                <>
                  <blockquote className="doctor-spotlight-quote">{location.doctorQuote}</blockquote>
                  <p className="doctor-spotlight-signature" aria-hidden="true">Dr. Kristi</p>
                </>
              )}
              <ul className="doctor-spotlight-facts">
                {location.personalHighlights.map((item) => (
                  <li key={item}>
                    <CheckCircle aria-hidden="true" size={15} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="doctor-beliefs">
              {carePhilosophy.map(([title, text, Icon]) => (
                <div className="doctor-belief" key={title}>
                  <Icon aria-hidden="true" size={22} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ── Clinic Details ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head location-details-head">
            <p className="eyebrow">Visit Information</p>
            <h2>Plan your visit to our {location.shortName} clinic.</h2>
            <p>Each detail gets its own row so it is easy to scan before you call, drive over, or schedule your first appointment.</p>
          </div>
          <div className="location-details-grid">

            {/* Address */}
            <div className="location-detail-row">
              <div className="location-detail-icon">
                <MapPin aria-hidden="true" size={20} />
              </div>
              <div className="location-detail-content">
                <h3>Address</h3>
                <p>{location.address}</p>
                <ul className="location-detail-bullets">
                  <li>Easy clinic access for local pet families</li>
                  <li>{location.quickFacts.nearby}</li>
                </ul>
                <a
                  href={siteLocation.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="location-detail-link"
                >
                  <Navigation aria-hidden="true" size={14} />
                  Get directions
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="location-detail-row">
              <div className="location-detail-icon">
                <Phone aria-hidden="true" size={20} />
              </div>
              <div className="location-detail-content">
                <h3>Phone</h3>
                <a href={`tel:${location.tel}`} className="location-detail-phone">{location.phone}</a>
                <p className="location-detail-note">Call for appointments, urgent questions, and same-day availability.</p>
                <ul className="location-detail-bullets">
                  <li>Best first step if your pet is sick or symptoms are changing</li>
                  <li>Our team can help you choose the right appointment type</li>
                </ul>
              </div>
            </div>

            {/* Hours */}
            <div className="location-detail-row">
              <div className="location-detail-icon">
                <Clock aria-hidden="true" size={20} />
              </div>
              <div className="location-detail-content">
                <h3>Hours</h3>
                <ul className="location-hours-list">
                  {siteLocation.hours.map((h) => <li key={h}>{h}</li>)}
                </ul>
                <p className="location-detail-note">Saturday availability may rotate. Call ahead before planning a weekend visit.</p>
              </div>
            </div>

            {/* Parking */}
            <div className="location-detail-row">
              <div className="location-detail-icon">
                <Car aria-hidden="true" size={20} />
              </div>
              <div className="location-detail-content">
                <h3>Parking</h3>
                <p>{location.quickFacts.parking}</p>
                <ul className="location-detail-bullets">
                  <li>Pull in close to the clinic instead of searching for street parking</li>
                  <li>Helpful for senior pets, cats in carriers, and nervous dogs</li>
                </ul>
              </div>
            </div>

            {/* Patients */}
            <div className="location-detail-row">
              <div className="location-detail-icon">
                <HeartPulse aria-hidden="true" size={20} />
              </div>
              <div className="location-detail-content">
                <h3>Patients Seen</h3>
                <p>{location.quickFacts.petsSeen}</p>
                <ul className="location-detail-bullets">
                  <li>{location.quickFacts.mainServices}</li>
                  <li>Relationship-based care from puppy and kitten visits through senior pet support</li>
                </ul>
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* ── Google Map ── */}
      <section className="location-section location-section-white location-map-section">
        <Container>
          <div className="location-map-block">
            <div className="location-map-block-head">
              <div>
                <p className="eyebrow">Directions & Parking</p>
                <h2>{location.directionsHeading}</h2>
                <p>{location.directionsCopy}</p>
              </div>
              <div className="location-map-actions">
                <a className="btn btn-primary" href={siteLocation.mapUrl} target="_blank" rel="noopener noreferrer">
                  Get Directions
                </a>
                <a className="btn btn-ghost" href={`tel:${location.tel}`}>Call {location.shortName}</a>
              </div>
            </div>
            <div className="location-map-embed-full">
              <iframe
                src={siteLocation.mapEmbedUrl}
                title={`Google Map — Veterinary Medical Centers ${location.shortName}`}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* ── Veterinary Services ── */}
      <section className="location-section location-section-cream">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Veterinary Services</p>
            <h2>{location.servicesHeading}</h2>
            <p>Six of the most requested services at our {location.shortName} clinic — from first puppy and kitten visits through senior pet care.</p>
          </div>
          <div className="location-service-grid">
            {locationServices.map((service) => (
              <article className="location-service-card" key={service.slug}>
                <Stethoscope aria-hidden="true" size={20} />
                <h3>{service.title}</h3>
                <p>{service.shortDescription}</p>
                <Link href={`/services/${service.slug}/`}>{service.cta}</Link>
              </article>
            ))}
          </div>
          <div className="hero-actions location-timeline-actions">
            <Button href="/services/" variant="ghost">View All Services</Button>
          </div>
        </Container>
      </section>

      {/* ── Why This Clinic ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Why This Location</p>
            <h2>{location.whyHeading}</h2>
          </div>
          <div className="location-card-grid">
            {location.whyCards.map((card) => (
              <article className="location-benefit-card" key={card.title}>
                <ShieldCheck aria-hidden="true" size={22} />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Pets Photo Strip ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">Familiar Faces</p>
            <h2>Pets of {location.shortName}</h2>
            <p>Real patients from the Veterinary Medical Centers family, shared with their owners&rsquo; permission.</p>
          </div>
          <div className="pet-strip">
            {pawstimonials.map((pet) => (
              <figure className="pet-strip-card" key={pet.pet}>
                <div className="pet-strip-media">
                  <Image src={pet.image} alt={pet.alt} fill sizes="(max-width: 640px) 45vw, 190px" />
                </div>
                <figcaption>
                  <strong>{pet.pet}</strong>
                  <span>{pet.community}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Reviews ── */}
      <section className="location-section location-section-cream">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">What Pet Owners Say</p>
            <h2>What {location.shortName} Pet Owners Say</h2>
            <p>Real reviews from families who bring their dogs and cats to our {location.shortName} clinic.</p>
          </div>
          <div className="location-review-grid">
            {locationTestimonials.map((review) => (
              <article className="location-review-card" key={review.name}>
                <div className="location-review-stars" role="img" aria-label="Five star rating">
                  {[...Array(5)].map((_, i) => <Star key={i} aria-hidden="true" size={15} />)}
                </div>
                <p>{review.text}</p>
                <footer>
                  <strong>{review.name}</strong>
                  <span>{review.location}</span>
                </footer>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ── First Visit ── */}
      <section className="location-section location-section-white">
        <Container>
          <div className="location-section-head">
            <p className="eyebrow">First Visit</p>
            <h2>What to expect at your first visit.</h2>
            <p>New patients are welcome at our {location.shortName} location. Here is how a first appointment typically works.</p>
          </div>
          <div className="location-timeline-vertical">
            {firstVisitSteps.map(([title, text], index) => (
              <article key={title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="hero-actions location-timeline-actions">
            <Button href="/new-patients/" variant="ghost">New Patient Information</Button>
            <Button href="/book-appointment/">Request Appointment</Button>
          </div>
        </Container>
      </section>

      <FAQSection faqs={location.faqs} title={`Questions about our vet in ${location.shortName} KY.`} />

      <CTASection
        title={`Ready to Visit a Vet in ${location.shortName} KY?`}
        body={`Call our ${location.shortName} team, request an appointment online, or complete your new patient form before your first visit.`}
        primary={{ label: "Book Appointment", href: "/book-appointment/" }}
        secondary={{ label: "New Patient Information", href: "/new-patients/" }}
        footnote={
          <>
            Existing patient?{" "}
            {onlineHelpLocationSlug && (
              <>
                <Link href={onlineHelpPath(onlineHelpLocationSlug, "refill")}>Request a refill</Link>
                {" · "}
                <Link href={onlineHelpPath(onlineHelpLocationSlug, "records")}>Request records</Link>
                {" · "}
                <Link href={onlineHelpPath(onlineHelpLocationSlug, "general")}>Ask a question</Link>
              </>
            )}
            {relatedLocation && (
              <>
                {" — "}
                <Link href={`/locations/${relatedLocation.slug}/`}>{location.crossLinkCta}</Link>.
              </>
            )}
          </>
        }
      />

      <JsonLd
        data={[
          webpageSchema(`/locations/${location.slug}/`, location.seo.title, location.seo.description),
          locationVeterinaryCareSchema(location, `/locations/${location.slug}/`),
          serviceListSchema(locationServices.map((service) => ({ name: service.title, description: service.shortDescription, path: `/services/${service.slug}/` }))),
          breadcrumbSchema(crumbs),
          faqSchema(location.faqs),
          personSchema({
            name: "Dr. Kristi Baker",
            jobTitle: "Practice Owner & Veterinarian",
            credentials: "DVM",
            path: `/locations/${location.slug}/`,
            image: location.doctorImage ? absoluteUrl(location.doctorImage) : undefined,
            description:
              "Dr. Kristi Baker brings more than two decades of veterinary experience to pets and families across Northern Kentucky, combining practical medical guidance with a calm, approachable style."
          })
        ]}
      />
    </>
  );
}
