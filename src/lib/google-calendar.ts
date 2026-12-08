import "server-only";

import { createSign } from "node:crypto";
import { after } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.events";
const ACTIVE_STATUSES = new Set(["pending", "confirmed"]);
const REMOVED_STATUSES = new Set(["cancelled", "rejected", "expired"]);

type CalendarConfig = { calendarId: string; serviceAccountEmail: string; privateKey: string };
type AppointmentForCalendar = {
  id: string;
  status: string;
  service_name: string;
  starts_at: string;
  ends_at: string;
  google_calendar_event_id: string | null;
  customers: { full_name: string; phone: string; email: string | null } | null;
};

function getConfig(): CalendarConfig | null {
  if (process.env.GOOGLE_CALENDAR_ENABLED !== "true") return null;
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim();
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  return calendarId && serviceAccountEmail && privateKey ? { calendarId, serviceAccountEmail, privateKey } : null;
}

export function isGoogleCalendarConfigured(): boolean {
  return getConfig() !== null;
}

function base64Url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function getAccessToken(config: CalendarConfig): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64Url(JSON.stringify({
    iss: config.serviceAccountEmail,
    scope: CALENDAR_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }))}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const assertion = `${unsigned}.${signer.sign(config.privateKey, "base64url")}`;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const data = await response.json() as { access_token?: string; error_description?: string };
  if (!response.ok || !data.access_token) throw new Error(data.error_description || "GOOGLE_TOKEN_FAILED");
  return data.access_token;
}

function eventPayload(appointment: AppointmentForCalendar) {
  const customer = appointment.customers;
  const pendingPrefix = appointment.status === "pending" ? "Pendiente · " : "";
  return {
    summary: `${pendingPrefix}${appointment.service_name} — ${customer?.full_name || "Cliente"}`,
    description: [
      `Cita creada desde LA BARBER STUDIO`,
      customer?.phone ? `Teléfono: ${customer.phone}` : null,
      customer?.email ? `Correo: ${customer.email}` : null,
    ].filter(Boolean).join("\n"),
    start: { dateTime: appointment.starts_at, timeZone: "Europe/Madrid" },
    end: { dateTime: appointment.ends_at, timeZone: "Europe/Madrid" },
    extendedProperties: { private: { laBarberAppointmentId: appointment.id } },
  };
}

async function calendarRequest(config: CalendarConfig, token: string, path: string, init: RequestInit) {
  const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(config.calendarId)}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers },
  });
  if (!response.ok && response.status !== 404) {
    const body = await response.text();
    throw new Error(`GOOGLE_CALENDAR_${response.status}:${body.slice(0, 240)}`);
  }
  return response;
}

async function setSyncState(id: string, state: { eventId?: string | null; error?: string | null }) {
  const supabase = createServiceClient();
  await supabase.from("appointments").update({
    ...(state.eventId !== undefined ? { google_calendar_event_id: state.eventId } : {}),
    google_calendar_synced_at: state.error ? null : new Date().toISOString(),
    google_calendar_sync_error: state.error ?? null,
  }).eq("id", id);
}

export async function syncAppointmentToGoogleCalendar(appointmentId: string): Promise<void> {
  const config = getConfig();
  if (!config) return;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("appointments")
    .select("id, status, service_name, starts_at, ends_at, google_calendar_event_id, customers(full_name, phone, email)")
    .eq("id", appointmentId)
    .maybeSingle();
  const appointment = data as AppointmentForCalendar | null;
  if (!appointment) return;

  try {
    const token = await getAccessToken(config);
    if (REMOVED_STATUSES.has(appointment.status)) {
      if (appointment.google_calendar_event_id) {
        await calendarRequest(config, token, `/events/${encodeURIComponent(appointment.google_calendar_event_id)}`, { method: "DELETE" });
      }
      await setSyncState(appointment.id, { eventId: null });
      return;
    }
    if (!ACTIVE_STATUSES.has(appointment.status)) return;

    const payload = eventPayload(appointment);
    if (appointment.google_calendar_event_id) {
      const response = await calendarRequest(config, token, `/events/${encodeURIComponent(appointment.google_calendar_event_id)}`, {
        method: "PATCH", body: JSON.stringify(payload),
      });
      if (response.status !== 404) {
        await setSyncState(appointment.id, {});
        return;
      }
    }
    const response = await calendarRequest(config, token, "/events", { method: "POST", body: JSON.stringify(payload) });
    const event = await response.json() as { id?: string };
    if (!event.id) throw new Error("GOOGLE_CALENDAR_EVENT_ID_MISSING");
    await setSyncState(appointment.id, { eventId: event.id });
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 500) : "GOOGLE_CALENDAR_UNKNOWN_ERROR";
    console.error("No se ha podido sincronizar Google Calendar", { appointmentId, message });
    await setSyncState(appointment.id, { error: message });
  }
}

/** Sincroniza una vez las citas futuras que existían antes de activar la integración. */
export async function syncUpcomingAppointmentsToGoogleCalendar(): Promise<number> {
  if (!getConfig()) throw new Error("GOOGLE_CALENDAR_NOT_CONFIGURED");
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("id")
    .in("status", ["pending", "confirmed"])
    .gte("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(500);
  if (error) throw error;
  for (const appointment of data ?? []) await syncAppointmentToGoogleCalendar(appointment.id);
  return data?.length ?? 0;
}

/** Ejecuta la sincronización fuera de la respuesta de reserva, sin bloquear al cliente. */
export function processGoogleCalendarAfterResponse(appointmentId: string) {
  after(async () => { await syncAppointmentToGoogleCalendar(appointmentId); });
}
