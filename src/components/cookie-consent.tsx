"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

export const CONSENT_STORAGE_KEY = "la-barber-cookie-consent-v2";
const LEGACY_CONSENT_STORAGE_KEY = "la-barber-cookie-consent-v1";
export const CONSENT_CHANGE_EVENT = "la-barber:consent-change";
export const CONSENT_OPEN_EVENT = "la-barber:open-consent";

export type ConsentPreferences = {
  external: boolean;
  analytics: boolean;
  updatedAt: string;
};

export function parseConsent(value: string | null): ConsentPreferences | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<ConsentPreferences>;
    if (typeof parsed.external !== "boolean") return null;
    return {
      external: parsed.external,
      analytics: parsed.analytics === true,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date(0).toISOString(),
    };
  } catch {
    return null;
  }
}

export function readConsent(): ConsentPreferences | null {
  try {
    return parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

function consentSnapshot() {
  try { return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? ""; } catch { return ""; }
}

function subscribeConsent(callback: () => void) {
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useConsentPreferences(): ConsentPreferences | null {
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "");
  return parseConsent(snapshot);
}

export function saveConsent(values: Pick<ConsentPreferences, "external" | "analytics">) {
  const preferences = { ...values, updatedAt: new Date().toISOString() } satisfies ConsentPreferences;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(preferences));
  window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: preferences }));
}

export function CookieConsent() {
  const preferences = useConsentPreferences();
  const [forcedOpen, setForcedOpen] = useState(false);
  const [external, setExternal] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const reopen = () => {
      const saved = readConsent();
      setExternal(saved?.external ?? false);
      setAnalytics(saved?.analytics ?? false);
      setForcedOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  const open = forcedOpen || preferences === null;
  if (!open) return null;

  const choose = (values: Pick<ConsentPreferences, "external" | "analytics">) => {
    saveConsent(values);
    setForcedOpen(false);
  };

  return (
    <aside aria-label="Preferencias de privacidad" className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[80] mx-auto max-w-3xl rounded-2xl border border-white/15 bg-[#1b1b1b]/95 p-4 shadow-2xl backdrop-blur-xl sm:inset-x-4 sm:p-5 md:bottom-5 md:p-6">
      <div className="space-y-5">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-white">Tu privacidad</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Usamos almacenamiento necesario para el acceso y las reservas. Google Maps y Analytics solo se cargarán con tu permiso.
          </p>
          <p className="mt-2 text-xs text-muted"><Link className="underline underline-offset-4 hover:text-white" href="/cookies">Ver política de cookies</Link></p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 p-3 text-sm"><input type="checkbox" checked={external} onChange={(event) => setExternal(event.target.checked)} className="mt-1 size-4 shrink-0 accent-[var(--gold)]" /><span><strong className="block text-white">Contenido externo</strong><span className="mt-1 block text-xs leading-5 text-muted">Permite mostrar Google Maps.</span></span></label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 p-3 text-sm"><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} className="mt-1 size-4 shrink-0 accent-[var(--gold)]" /><span><strong className="block text-white">Analítica</strong><span className="mt-1 block text-xs leading-5 text-muted">Nos ayuda a mejorar la web y el proceso de reserva.</span></span></label>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button type="button" onClick={() => choose({ external: false, analytics: false })} className="h-11 rounded-full border border-white/20 px-5 text-xs font-bold uppercase transition hover:border-white">Solo necesarias</button>
          <button type="button" onClick={() => choose({ external, analytics })} className="h-11 rounded-full border border-gold/50 px-5 text-xs font-bold uppercase text-gold-light transition hover:border-gold">Guardar selección</button>
          <button type="button" onClick={() => choose({ external: true, analytics: true })} className="h-11 rounded-full bg-gold px-5 text-xs font-extrabold uppercase text-black transition hover:bg-gold-light">Aceptar todo</button>
        </div>
      </div>
    </aside>
  );
}

export function CookieSettingsLink({ className = "" }: { className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>Configurar cookies</button>;
}

