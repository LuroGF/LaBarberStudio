import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AtSign, CalendarDays, Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { ConsentMap } from "@/components/consent-map";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { WEEKDAYS } from "@/lib/schedule";
import { resolveInstagramHandle } from "@/lib/social";
import { createServiceClient } from "@/lib/supabase/admin";
import type { BusinessHourRow } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contacto | LA BARBER STUDIO",
  description: "Contacto, ubicación, horario y reservas de LA BARBER STUDIO en Fuenlabrada.",
  alternates: { canonical: "/contacto" },
};

type Settings = { business_name: string; address: string; phone_whatsapp: string; instagram_handle: string };
const fallback: Settings = { business_name: "LA BARBER STUDIO", address: "Calle de Gazaperas 18, 28944 Fuenlabrada, Madrid", phone_whatsapp: "", instagram_handle: "labarber_studio" };

export const instant = false;

export default async function ContactPage() {
  await connection();
  const supabase = createServiceClient();
  const [settingsResult, hoursResult] = await Promise.all([
    supabase.from("business_settings").select("business_name, address, phone_whatsapp, instagram_handle").eq("id", true).maybeSingle(),
    supabase.from("business_hours").select("id, weekday, start_time, end_time").order("weekday").order("start_time"),
  ]);
  const settings = (settingsResult.data as Settings | null) ?? fallback;
  const hours = (hoursResult.data ?? []) as BusinessHourRow[];
  const address = formatAddress(settings.address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  const phoneDigits = settings.phone_whatsapp.replace(/\D/g, "");
  const whatsappUrl = phoneDigits ? `https://wa.me/${phoneDigits}` : null;
  const instagram = resolveInstagramHandle(settings.instagram_handle);

  return (
    <div className="min-h-dvh bg-background">
      <PublicPageHeader />
      <main className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">Contacto · Fuenlabrada</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black uppercase leading-[0.9] tracking-[-0.055em] text-white sm:text-7xl">Ven a vernos.<br /><span className="text-gold">Reserva cuando quieras.</span></h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">Encuentra la barbería, consulta el horario o reserva directamente la hora que mejor te encaje.</p>

          <div className="mt-12 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="rounded-3xl border border-white/10 bg-surface p-6 sm:p-9">
              <h2 className="text-xl font-extrabold uppercase text-white">Datos de contacto</h2>
              <dl className="mt-7 divide-y divide-white/10 border-y border-white/10">
                <div className="flex gap-4 py-5"><MapPin className="mt-0.5 shrink-0 text-gold" size={20} /><div><dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Dirección</dt><dd className="mt-1.5 font-semibold leading-6 text-white">{address}</dd><a className="mt-2 inline-block text-sm font-semibold text-gold-light hover:text-gold" href={mapsUrl} target="_blank" rel="noreferrer">Abrir en Google Maps →</a></div></div>
                {phoneDigits && <div className="flex gap-4 py-5"><Phone className="mt-0.5 shrink-0 text-gold" size={20} /><div><dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Teléfono</dt><dd className="mt-1.5"><a className="font-semibold text-white hover:text-gold-light" href={`tel:+${phoneDigits}`}>{settings.phone_whatsapp}</a></dd></div></div>}
                <div className="flex gap-4 py-5"><AtSign className="mt-0.5 shrink-0 text-gold" size={20} /><div><dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Instagram</dt><dd className="mt-1.5"><a className="font-semibold text-white hover:text-gold-light" target="_blank" rel="noreferrer" href={`https://www.instagram.com/${instagram}/`}>@{instagram}</a></dd></div></div>
              </dl>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/reservar" className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-extrabold uppercase tracking-wide text-black hover:bg-gold-light"><CalendarDays size={17} /> Reservar cita</Link>
                {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full border border-gold/40 px-5 text-sm font-extrabold uppercase tracking-wide text-gold-light hover:border-gold"><MessageCircle size={17} /> WhatsApp</a>}
              </div>
            </section>
            <section className="rounded-3xl border border-white/10 bg-[#161616] p-6 sm:p-9">
              <div className="flex items-center gap-3"><Clock3 className="text-gold" size={21} /><h2 className="text-xl font-extrabold uppercase text-white">Horario de apertura</h2></div>
              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {Object.entries(WEEKDAYS).map(([weekday, day]) => {
                  const ranges = hours.filter((item) => item.weekday === Number(weekday)).map((item) => `${item.start_time.slice(0, 5)}–${item.end_time.slice(0, 5)}`);
                  return <div key={day} className="flex items-center justify-between gap-5 py-4 text-sm"><dt className="font-semibold text-white">{day}</dt><dd className="text-right text-muted">{ranges.length ? ranges.join(" · ") : "Cerrado"}</dd></div>;
                })}
              </dl>
              <p className="mt-6 text-sm leading-6 text-muted">La disponibilidad de cada servicio se actualiza en tiempo real al reservar.</p>
            </section>
          </div>
          <div className="mt-5"><ConsentMap businessName={settings.business_name} address={address} mapsUrl={mapsUrl} embedUrl={mapEmbedUrl} /></div>
        </div>
      </main>
      <SiteFooter settings={{ ...settings, address }} hours={hours} />
    </div>
  );
}

function formatAddress(address: string) {
  if (/\b28944\b/.test(address)) return address;
  return /Fuenlabrada/i.test(address) ? address.replace(/,?\s*Fuenlabrada/i, ", 28944 Fuenlabrada") : `${address}, 28944 Fuenlabrada, Madrid`;
}
