import { createServiceClient } from "@/lib/supabase/admin";
import { WEEKDAYS } from "@/lib/schedule";
import { SITE_URL } from "@/lib/site";
import type { BusinessHourRow, Service } from "@/lib/types";
import { connection } from "next/server";

export async function GET() {
  await connection();
  const supabase = createServiceClient();
  const [settingsResult, servicesResult, hoursResult] = await Promise.all([
    supabase.from("business_settings").select("business_name, address, phone_whatsapp, instagram_handle").eq("id", true).maybeSingle(),
    supabase.from("services").select("name, description, price_cents, duration_minutes, is_active, sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("business_hours").select("id, weekday, start_time, end_time").order("weekday").order("start_time"),
  ]);

  const settings = settingsResult.data ?? { business_name: "LA BARBER STUDIO", address: "Calle de Gazaperas 18, 28944 Fuenlabrada, Madrid", phone_whatsapp: "", instagram_handle: "labarber_studio" };
  const address = formatAddress(settings.address);
  const services = (servicesResult.data ?? []) as Pick<Service, "name" | "description" | "price_cents" | "duration_minutes">[];
  const hours = (hoursResult.data ?? []) as BusinessHourRow[];
  const phone = settings.phone_whatsapp ? `+${settings.phone_whatsapp.replace(/\D/g, "")}` : "Consultar en la web";
  const instagram = settings.instagram_handle.replace(/^@/, "") || "labarber_studio";
  const hoursText = Object.entries(WEEKDAYS).map(([weekday, day]) => {
    const ranges = hours.filter((item) => item.weekday === Number(weekday)).map((item) => `${item.start_time.slice(0, 5)}-${item.end_time.slice(0, 5)}`);
    return `- ${day}: ${ranges.length ? ranges.join(" y ") : "Cerrado"}`;
  });
  const servicesText = services.map((service) => `- ${service.name}: ${(service.price_cents / 100).toLocaleString("es-ES", { minimumFractionDigits: 2 })} EUR, ${service.duration_minutes} min${service.description ? `. ${service.description}` : ""}`);

  const content = [
    `# ${settings.business_name}`,
    "",
    `> Barbería en Fuenlabrada, Madrid. Reserva de cita online con huecos reales.`,
    "",
    "## Información esencial",
    `- Web: ${SITE_URL}`,
    `- Reservas: ${SITE_URL}/reservar`,
    `- Dirección: ${address}`,
    `- Teléfono y WhatsApp: ${phone}`,
    `- Instagram: https://www.instagram.com/${instagram}/`,
    "",
    "## Servicios",
    ...servicesText,
    "",
    "## Horario",
    ...hoursText,
    "",
    "## Páginas principales",
    `- Inicio: ${SITE_URL}/`,
    `- Reservar cita: ${SITE_URL}/reservar`,
    `- Contacto: ${SITE_URL}/contacto`,
    "",
    "La información de disponibilidad y precios puede cambiar. Para reservar, utiliza siempre la página de reservas.",
  ].join("\n");

  return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
}

function formatAddress(address: string) {
  if (/\b28944\b/.test(address)) return address;
  return /Fuenlabrada/i.test(address) ? address.replace(/,?\s*Fuenlabrada/i, ", 28944 Fuenlabrada") : `${address}, 28944 Fuenlabrada, Madrid`;
}
