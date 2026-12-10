import { Suspense } from "react";
import { BookAppointmentClinicChoice } from "@/components/sections/BookAppointmentClinicChoice";
import { BookAppointmentSwitch } from "@/components/sections/BookAppointmentSwitch";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, JsonLd, webpageSchema } from "@/lib/schema";
import { getPublicSettings } from "@/lib/settings/public";

export const metadata = pageMetadata({
  title: "Book a Vet Appointment | Veterinary Medical Centers",
  description:
    "Book a veterinary appointment at VMC. New patients can register, and existing clients can use the portal, phone, online help, pharmacy, or contact options.",
  path: "/book-appointment/"
});

export default async function BookAppointmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const settings = await getPublicSettings();
  const { locale: localeParam } = await params;
  const locale = isLocale(localeParam) ? localeParam : "en";
  const locations = settings.publicLocations;

  return (
    <>
      {/* The clinic-choice screen is the default and is what gets pre-rendered. */}
      <Suspense fallback={<BookAppointmentClinicChoice locations={locations} />}>
        <BookAppointmentSwitch
          pharmacyUrl={settings.externalLinks.pharmacyUrl}
          liveChatEnabled={settings.liveChat.liveChatEnabled}
          locations={locations}
          locale={locale}
        />
      </Suspense>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Book Appointment", href: "/book-appointment/" }]} />
      <JsonLd
        data={[
          webpageSchema(
            "/book-appointment/",
            "Book a Vet Appointment | Veterinary Medical Centers",
            "Book a veterinary appointment with Veterinary Medical Centers in Fort Thomas or Independence, Kentucky."
          ),
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Book Appointment", path: "/book-appointment/" }])
        ]}
      />
    </>
  );
}
