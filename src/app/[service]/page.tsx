import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Check, Clock3, MapPin, Scissors } from "lucide-react";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { formatEuros } from "@/lib/schedule";
import { SERVICE_PAGE_DEFINITIONS, isServicePageSlug } from "@/lib/service-pages";
import { SITE_URL } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/admin";
import type { BusinessHourRow, Service } from "@/lib/types";

type PageProps = { params: Promise<{ service: string }> };
type Settings = { business_name: string; address: string; phone_whatsapp: string; instagram_handle: string };
const fallback: Settings = { business_name: "LA BARBER STUDIO", address: "Calle de Gazaperas 18, 28944 Fuenlabrada, Madrid", phone_whatsapp: "", instagram_handle: "labarber_studio" };

// Estas páginas reciben precio, duración y disponibilidad del catálogo real.
// Deben generarse al pedirlas, igual que las demás vistas públicas con datos vivos.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { service: slug } = await params;
  if (!isServicePageSlug(slug)) return {};
  const page = SERVICE_PAGE_DEFINITIONS[slug];
  return { title: `${page.title} | LA BARBER STUDIO`, description: page.description, alternates: { canonical: `/${slug}` } };
}

export default async function ServicePage({ params }: PageProps) {
  await connection();
  const { service: slug } = await params;
  if (!isServicePageSlug(slug)) notFound();
  const page = SERVICE_PAGE_DEFINITIONS[slug];
  const supabase = createServiceClient();
  const [servicesResult, settingsResult, hoursResult] = await Promise.all([
    supabase.from("services").select("id, name, description, price_cents, duration_minutes, is_active, sort_order").eq("is_active", true).order("sort_order"),
    supabase.from("business_settings").select("business_name, address, phone_whatsapp, instagram_handle").eq("id", true).maybeSingle(),
    supabase.from("business_hours").select("id, weekday, start_time, end_time").order("weekday").order("start_time"),
  ]);
  const service = ((servicesResult.data ?? []) as Service[]).find((item) => item.name === page.serviceName);
  if (!service) notFound();
  const settings = (settingsResult.data as Settings | null) ?? fallback;
  const hours = (hoursResult.data ?? []) as BusinessHourRow[];
  const address = formatAddress(settings.address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const bookingUrl = `/reservar?servicio=${service.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description || page.description,
    url: `${SITE_URL}/${slug}`,
    provider: { "@id": `${SITE_URL}/#business`, name: settings.business_name },
    areaServed: { "@type": "City", name: "Fuenlabrada" },
    offers: { "@type": "Offer", price: (service.price_cents / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/InStock", url: `${SITE_URL}${bookingUrl}` },
  };

  return (
    <div className="min-h-dvh bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PublicPageHeader />
      <main>
        <section className="border-b border-white/10 px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">{page.eyebrow}</p>
              <h1 className="mt-4 max-w-4xl text-4xl font-black uppercase leading-[0.9] tracking-[-0.055em] text-white sm:text-7xl">{page.title}</h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">{page.intro}</p>
              <Link href={bookingUrl} className="mt-8 inline-flex h-14 items-center justify-center gap-3 rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wide text-black transition hover:bg-gold-light">Reservar {service.name.toLowerCase()} <ArrowRight size={18} /></Link>
            </div>
            <aside className="rounded-3xl border border-gold/30 bg-surface p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Servicio</p>
              <h2 className="mt-2 text-2xl font-extrabold uppercase text-white">{service.name}</h2>
              {service.description && <p className="mt-3 text-sm leading-6 text-muted">{service.description}</p>}
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5"><div><dt className="text-xs text-muted">Duración</dt><dd className="mt-1 flex items-center gap-2 font-bold text-white"><Clock3 size={16} className="text-gold" />{service.duration_minutes} min</dd></div><div><dt className="text-xs text-muted">Precio</dt><dd className="mt-1 text-xl font-extrabold text-gold-light">{formatEuros(service.price_cents)}</dd></div></dl>
            </aside>
          </div>
        </section>
        <section className="bg-[#161616] px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            <div><p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">La cita, clara desde el principio</p><h2 className="mt-4 text-3xl font-black uppercase leading-[0.95] tracking-[-0.045em] text-white sm:text-5xl">Tu tiempo cuenta.</h2></div>
            <ul className="grid gap-4 sm:grid-cols-3">{page.details.map((detail) => <li key={detail} className="rounded-2xl border border-white/10 bg-background p-5 text-sm leading-6 text-muted"><Check className="mb-4 text-gold" size={20} /><span>{detail}</span></li>)}</ul>
          </div>
        </section>
        <section className="px-5 py-16 sm:px-8 sm:py-24"><div className="mx-auto grid max-w-7xl gap-8 rounded-3xl border border-white/10 bg-surface p-7 sm:grid-cols-[1fr_auto] sm:items-center sm:p-10"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">LA BARBER STUDIO</p><h2 className="mt-3 text-3xl font-black uppercase leading-[0.95] text-white">Reserva tu hueco en Fuenlabrada.</h2><a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-muted hover:text-gold-light"><MapPin size={17} className="text-gold" />{address}</a></div><Link href={bookingUrl} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-extrabold uppercase tracking-wide text-black hover:bg-gold-light"><Scissors size={17} /> Reservar ahora</Link></div></section>
      </main>
      <SiteFooter settings={{ ...settings, address }} hours={hours} />
    </div>
  );
}

function formatAddress(address: string) {
  if (/\b28944\b/.test(address)) return address;
  return /Fuenlabrada/i.test(address) ? address.replace(/,?\s*Fuenlabrada/i, ", 28944 Fuenlabrada") : `${address}, 28944 Fuenlabrada, Madrid`;
}
