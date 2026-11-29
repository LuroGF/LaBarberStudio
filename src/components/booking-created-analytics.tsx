"use client";

import { useEffect } from "react";
import { ANALYTICS_READY_EVENT, trackAnalyticsEvent } from "@/lib/analytics";
import { useConsentPreferences } from "@/components/cookie-consent";

export function BookingCreatedAnalytics({ appointmentId, serviceName, priceCents }: { appointmentId: string; serviceName: string; priceCents: number }) {
  const preferences = useConsentPreferences();

  useEffect(() => {
    if (!preferences?.analytics) return;
    const storageKey = `la-barber-analytics-booking-${appointmentId}`;
    const send = () => {
      if (!window.laBarberAnalyticsReady || window.sessionStorage.getItem(storageKey)) return;
      trackAnalyticsEvent("generate_lead", {
        currency: "EUR",
        value: priceCents / 100,
        appointment_id: appointmentId,
        service_name: serviceName,
      });
      window.sessionStorage.setItem(storageKey, "1");
    };
    send();
    window.addEventListener(ANALYTICS_READY_EVENT, send);
    return () => window.removeEventListener(ANALYTICS_READY_EVENT, send);
  }, [appointmentId, preferences?.analytics, priceCents, serviceName]);

  return null;
}

