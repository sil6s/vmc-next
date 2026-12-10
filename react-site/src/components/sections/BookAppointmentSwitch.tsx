"use client";

import { useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import type { PublicLocation } from "@/lib/settings/public";
import { BookAppointmentClinicChoice } from "./BookAppointmentClinicChoice";
import { BookAppointmentExperience } from "./BookAppointmentExperience";

type Props = {
  pharmacyUrl: string;
  liveChatEnabled: boolean;
  locations: PublicLocation[];
  locale: Locale;
};

/**
 * Reads ?type= and ?flow= in the browser so the booking page itself can be pre-rendered.
 * Deep links from the New Patients page (?type=new / ?type=existing) and the classic
 * choose screen (?flow=classic) keep using the original flow. Everything else lands on
 * the simplified clinic-choice screen that routes into Otto.
 */
export function BookAppointmentSwitch({ pharmacyUrl, liveChatEnabled, locations, locale }: Props) {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const initialMode = type === "new" || type === "existing" ? type : "choose";
  const useClassicFlow = initialMode !== "choose" || searchParams.get("flow") === "classic";

  if (!useClassicFlow) return <BookAppointmentClinicChoice locations={locations} />;

  return (
    <BookAppointmentExperience
      portalUrl="/patient-portal-online-booking/"
      pharmacyUrl={pharmacyUrl}
      liveChatEnabled={liveChatEnabled}
      locations={locations}
      initialMode={initialMode}
      locale={locale}
    />
  );
}
