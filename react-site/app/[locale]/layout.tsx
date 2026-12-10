import type { Metadata, Viewport } from "next";
import { Caveat, Instrument_Sans, Playfair_Display } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import { ChatSupportWidget } from "@/components/layout/ChatSupportWidget";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LocalizedStaticLinks } from "@/components/layout/LocalizedStaticLinks";
import { LocaleBanners } from "@/components/layout/LocaleBanners";
import { StaticPageTranslator } from "@/components/layout/StaticPageTranslator";
import { UmamiTracker } from "@/components/layout/UmamiTracker";
import { isLocale, locales } from "@/lib/i18n";
import { cleanSeoTitle } from "@/lib/metadata";
import { getPublicSettings } from "@/lib/settings/public";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/schema";

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

const script = Caveat({
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap"
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();

  return {
    metadataBase: new URL(settings.siteUrl),
    applicationName: "Veterinary Medical Centers",
    title: {
      default: cleanSeoTitle(settings.seo.defaultSeoTitle),
      template: "%s"
    },
    description: settings.seo.defaultMetaDescription,
    icons: {
      icon: [{ url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" }],
      shortcut: "/favicon-32x32.png",
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
    },
    manifest: "/manifest.webmanifest",
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true }
    }
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#a91b1b"
};

// Every public page is pre-rendered once per language. English URLs have no
// prefix; next.config.ts rewrites them to /en/... internally.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const settings = await getPublicSettings();
  const bookingHref = "/book-appointment/";

  return (
    <html lang={locale === "zh" ? "zh-Hans" : locale} className={`${sans.variable} ${serif.variable} ${script.variable}`}>
      <body suppressHydrationWarning>
        <AnnouncementBanner announcement={settings.announcement} />
        <Header
          locale={locale}
          ctaHref={bookingHref}
          locations={settings.publicLocations}
          onlinePortalUrl="/patient-portal-online-booking/"
          pharmacyUrl={settings.externalLinks.pharmacyUrl}
          showBookingButton={settings.quickControls.websiteBookingButton}
        />
        <LocaleBanners locale={locale} />
        <main id="main">
          <LocalizedStaticLinks locale={locale} />
          <StaticPageTranslator locale={locale} />
          {children}
        </main>
        <Footer
          locale={locale}
          locations={settings.publicLocations}
          onlinePortalUrl="/patient-portal-online-booking/"
          pharmacyUrl={settings.externalLinks.pharmacyUrl}
        />
        {settings.liveChat.liveChatEnabled && (
          <ChatSupportWidget
            locations={settings.publicLocations}
            appointmentHref={bookingHref}
          />
        )}
        <JsonLd data={[organizationSchema(settings), websiteSchema(settings.siteUrl)]} />
        <UmamiTracker />
      </body>
    </html>
  );
}
