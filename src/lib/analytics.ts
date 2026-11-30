"use client";

type AnalyticsParameters = Record<string, string | number | boolean>;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: IArguments[];
    gtag?: Gtag;
    laBarberAnalyticsReady?: boolean;
  }
}

export const ANALYTICS_READY_EVENT = "la-barber:analytics-ready";

export const GOOGLE_ANALYTICS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim() || "G-F3ED5GX4QY";

export function getAnalyticsPagePath(pathname: string): string | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  if (pathname === "/mi-cuenta" || pathname.startsWith("/mi-cuenta/")) return null;
  if (pathname === "/auth" || pathname.startsWith("/auth/")) return null;
  if (pathname.startsWith("/api/")) return null;
  if (pathname.startsWith("/cita/")) return "/cita/confirmacion";
  return pathname;
}

export function getGtag(): Gtag | null {
  if (typeof window === "undefined") return null;
  window.dataLayer ??= [];
  window.gtag ??= function gtag() {
    // Google procesa estos comandos como objetos Arguments, igual que en su snippet oficial.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  return window.gtag;
}

export function trackAnalyticsEvent(name: string, parameters: AnalyticsParameters = {}) {
  getGtag()?.("event", name, parameters);
}

export function clearAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim())
    .filter((name): name is string => Boolean(name && (name === "_ga" || name.startsWith("_ga_"))));
  const domains = [undefined, location.hostname, `.${location.hostname.replace(/^www\./, "")}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

