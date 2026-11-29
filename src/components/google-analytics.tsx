"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { ANALYTICS_READY_EVENT, clearAnalyticsCookies, getGtag, GOOGLE_ANALYTICS_ID } from "@/lib/analytics";
import { useConsentPreferences } from "@/components/cookie-consent";

export function GoogleAnalytics() {
  const preferences = useConsentPreferences();
  const pathname = usePathname();
  const configured = useRef(false);
  const enabled = Boolean(preferences?.analytics && GOOGLE_ANALYTICS_ID);

  useEffect(() => {
    const gtag = getGtag();
    if (!gtag) return;
    if (!enabled) {
      gtag("consent", "update", { analytics_storage: "denied" });
      configured.current = false;
      window.laBarberAnalyticsReady = false;
      clearAnalyticsCookies();
      return;
    }
    gtag("consent", "update", { analytics_storage: "granted" });
    if (!configured.current) {
      gtag("js", new Date());
      gtag("config", GOOGLE_ANALYTICS_ID, { send_page_view: false, anonymize_ip: true });
      configured.current = true;
      window.laBarberAnalyticsReady = true;
      window.dispatchEvent(new Event(ANALYTICS_READY_EVENT));
    }
    gtag("event", "page_view", {
      page_path: pathname,
      page_location: `${window.location.origin}${pathname}`,
      page_title: document.title,
    });
  }, [enabled, pathname]);

  if (!enabled) return null;
  return <Script id="google-analytics" src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`} strategy="afterInteractive" />;
}

