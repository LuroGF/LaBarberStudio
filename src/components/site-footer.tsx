import Link from "next/link";
import { AtSign, MapPin, Phone } from "lucide-react";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { resolveInstagramHandle } from "@/lib/social";
import type { BusinessHourRow } from "@/lib/types";
import { WEEKDAYS } from "@/lib/schedule";

type FooterSettings = { business_name: string; address: string; phone_whatsapp: string; instagram_handle: string };

export function SiteFooter({ settings, hours }: { settings: FooterSettings; hours: BusinessHourRow[] }) {
  const phoneDigits = settings.phone_whatsapp.replace(/\D/g, "");
  const instagram = resolveInstagramHandle(settings.instagram_handle);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;
  const openingSummary = Object.entries(WEEKDAYS).map(([weekday, day]) => {
    const ranges = hours.filter((item) => item.weekday === Number(weekday)).map((item) => `${item.start_time.slice(0, 5)}-${item.end_time.slice(0, 5)}`);
    return `${day}: ${ranges.length ? ranges.join(" · ") : "Cerrado"}`;
  });

  return (
    <footer className="border-t border-white/10 bg-[#101010] px-5 py-10 sm:px-8 sm:py-12">
      <div className="mx-auto grid max-w-7xl gap-9 text-sm sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr] lg:gap-14">
        <div>
          <p className="font-extrabold uppercase tracking-[0.12em] text-white">{settings.business_name}</p>
          <p className="mt-3 max-w-sm leading-6 text-muted">Barbería en Fuenlabrada. Reserva online, consulta disponibilidad real y gestiona tus citas desde cualquier dispositivo.</p>
          <Link href="/reservar" className="mt-5 inline-flex text-xs font-extrabold uppercase tracking-[0.14em] text-gold transition hover:text-gold-light">Reservar cita →</Link>
        </div>
        <address className="not-italic">
          <p className="font-bold uppercase tracking-[0.12em] text-white">Contacto</p>
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-3 flex items-start gap-2 leading-6 text-muted transition hover:text-gold-light"><MapPin className="mt-1 shrink-0 text-gold" size={16} />{settings.address}</a>
          {phoneDigits && <a href={`tel:+${phoneDigits}`} className="mt-3 flex items-center gap-2 text-muted transition hover:text-gold-light"><Phone className="shrink-0 text-gold" size={16} />{settings.phone_whatsapp}</a>}
          <a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-muted transition hover:text-gold-light"><AtSign className="shrink-0 text-gold" size={16} />@{instagram}</a>
        </address>
        <div>
          <p className="font-bold uppercase tracking-[0.12em] text-white">Horario</p>
          <dl className="mt-3 space-y-1.5 text-xs leading-5 text-muted">
            {openingSummary.map((item) => <div key={item}>{item}</div>)}
          </dl>
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-7xl flex-col gap-4 border-t border-white/10 pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {settings.business_name}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-3"><Link href="/contacto">Contacto</Link><Link href="/aviso-legal">Aviso legal</Link><Link href="/privacidad">Privacidad</Link><Link href="/cookies">Cookies</Link><CookieSettingsLink className="text-left" /><Link href="/mi-cuenta">Área de clientes</Link></div>
      </div>
    </footer>
  );
}
