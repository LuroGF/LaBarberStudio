import { SITE_URL } from "./site";
import type { BusinessHourRow, Service } from "./types";

export const BUSINESS_POSTAL_CODE = "28944";
const BUSINESS_GEO = { latitude: 40.2749199, longitude: -3.8000747 };

export type FaqItem = {
  question: string;
  answer: string;
};

export const LANDING_FAQS: readonly FaqItem[] = [
  { question: "¿Cómo reservo una cita?", answer: "Elige el servicio, la fecha y la hora disponible. Después completa tus datos y recibirás la confirmación por correo electrónico." },
  { question: "¿Necesito crear una cuenta para reservar?", answer: "No. Puedes reservar sin cuenta. Crear una cuenta te permite consultar y gestionar tus citas desde tu espacio de cliente." },
  { question: "¿Puedo cambiar o cancelar mi cita?", answer: "Sí. Desde tu espacio de cliente puedes consultar, cambiar o cancelar una cita dentro de las condiciones de antelación que se muestran al reservar." },
  { question: "¿Recibiré una confirmación de la cita?", answer: "Sí. Te enviaremos una confirmación por correo electrónico con los datos de tu reserva." },
  { question: "¿Dónde está LA BARBER STUDIO?", answer: "Estamos en Calle de Gazaperas 18, 28944 Fuenlabrada, Madrid. En la web tienes acceso directo al mapa para abrir la ruta." },
];

type SeoBusinessSettings = {
  business_name: string;
  address: string;
  phone_whatsapp: string;
  instagram_handle: string;
};

const schemaDays: Record<number, string> = {
  1: "https://schema.org/Monday",
  2: "https://schema.org/Tuesday",
  3: "https://schema.org/Wednesday",
  4: "https://schema.org/Thursday",
  5: "https://schema.org/Friday",
  6: "https://schema.org/Saturday",
  7: "https://schema.org/Sunday",
};

function priceRange(services: Service[]): string {
  if (!services.length) return "€";
  const prices = services.map((service) => service.price_cents);
  const minimum = Math.min(...prices) / 100;
  const maximum = Math.max(...prices) / 100;
  const format = (value: number) => `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(value)} €`;
  return minimum === maximum ? format(minimum) : `${format(minimum)}–${format(maximum)}`;
}

export function buildHairSalonJsonLd(
  settings: SeoBusinessSettings,
  services: Service[],
  hours: BusinessHourRow[],
) {
  const instagramHandle = settings.instagram_handle.replace(/^@/, "").trim();
  const telephone = settings.phone_whatsapp.trim();
  const addressParts = settings.address.split(",").map((part) => part.trim()).filter(Boolean);
  const hasStreetAddress = addressParts.length >= 2;
  const postcode = settings.address.match(/\b\d{5}\b/)?.[0] || BUSINESS_POSTAL_CODE;
  const locality = "Fuenlabrada";
  const googleBusinessProfileUrl = process.env.GOOGLE_BUSINESS_PROFILE_URL?.trim();
  const sameAs = [
    ...(instagramHandle ? [`https://www.instagram.com/${instagramHandle}/`] : []),
    ...(googleBusinessProfileUrl ? [googleBusinessProfileUrl] : []),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": `${SITE_URL}/#business`,
    name: settings.business_name,
    url: `${SITE_URL}/`,
    image: [
      `${SITE_URL}/opengraph-image`,
      `${SITE_URL}/brand/barbershop-hero-v1.webp`,
    ],
    logo: `${SITE_URL}/brand/lb-mark-512.png`,
    ...(telephone ? { telephone } : {}),
    priceRange: priceRange(services),
    currenciesAccepted: "EUR",
    address: {
      "@type": "PostalAddress",
      ...(hasStreetAddress ? { streetAddress: addressParts[0] } : {}),
      addressLocality: locality,
      addressRegion: "Madrid",
      postalCode: postcode,
      addressCountry: "ES",
    },
    geo: { "@type": "GeoCoordinates", ...BUSINESS_GEO },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.address}, ${BUSINESS_POSTAL_CODE}`)}`,
    areaServed: { "@type": "City", name: "Fuenlabrada" },
    ...(sameAs.length ? { sameAs } : {}),
    openingHoursSpecification: hours.flatMap((row) => {
      const dayOfWeek = schemaDays[row.weekday];
      return dayOfWeek ? [{
        "@type": "OpeningHoursSpecification",
        dayOfWeek,
        opens: row.start_time.slice(0, 5),
        closes: row.end_time.slice(0, 5),
      }] : [];
    }),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios de barbería",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        url: `${SITE_URL}/reservar?servicio=${service.id}`,
        price: (service.price_cents / 100).toFixed(2),
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        itemOffered: {
          "@type": "Service",
          name: service.name,
          ...(service.description ? { description: service.description } : {}),
        },
      })),
    },
    potentialAction: {
      "@type": "ReserveAction",
      target: `${SITE_URL}/reservar`,
      name: "Reservar cita",
    },
  };
}

export function buildFaqJsonLd(items: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
