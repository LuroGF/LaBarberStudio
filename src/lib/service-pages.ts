export const SERVICE_PAGE_DEFINITIONS = {
  "corte-pelo-fuenlabrada": {
    serviceName: "Corte de pelo",
    title: "Corte de pelo en Fuenlabrada",
    description: "Corte de pelo para hombre en Fuenlabrada, adaptado a tu estilo y con reserva online de hora real.",
    eyebrow: "Corte de pelo · Fuenlabrada",
    intro: "Un corte cuidado, directo y adaptado a cómo quieres llevarlo. Elige tu hora disponible y llega con la reserva resuelta.",
    details: ["Consulta el precio y la duración antes de reservar.", "Elige el hueco que mejor te encaje desde el móvil.", "Gestiona tu cita online si necesitas revisarla o modificarla."],
  },
  "arreglo-barba-fuenlabrada": {
    serviceName: "Barba solo",
    title: "Arreglo de barba en Fuenlabrada",
    description: "Arreglo de barba en Fuenlabrada con reserva online y atención al detalle en LA BARBER STUDIO.",
    eyebrow: "Barba · Fuenlabrada",
    intro: "Un servicio pensado para definir, mantener y cuidar tu barba con un acabado limpio y personal.",
    details: ["Reserva un hueco de forma rápida y sin llamadas.", "Consulta duración y precio antes de confirmar.", "Combínalo con tu próxima cita de corte cuando lo necesites."],
  },
  "corte-con-diseno-fuenlabrada": {
    serviceName: "Corte con diseño",
    title: "Corte con diseño en Fuenlabrada",
    description: "Corte con diseño en Fuenlabrada. Reserva online en LA BARBER STUDIO y define tu estilo con detalle.",
    eyebrow: "Corte con diseño · Fuenlabrada",
    intro: "Para quien busca un corte con un extra de detalle y una imagen que se note desde el primer vistazo.",
    details: ["Reserva con disponibilidad real.", "Revisa el precio y el tiempo del servicio antes de elegir hora.", "Gestiona todas tus próximas citas desde tu área de cliente."],
  },
  "colorimetria-fuenlabrada": {
    serviceName: "Color",
    title: "Colorimetría para hombre en Fuenlabrada",
    description: "Servicio de colorimetría para hombre en Fuenlabrada, con corte y reserva online en LA BARBER STUDIO.",
    eyebrow: "Colorimetría · Fuenlabrada",
    intro: "Un servicio de color personalizado para renovar tu imagen, con el tiempo necesario para cuidar cada detalle.",
    details: ["Consulta la duración completa antes de reservar.", "Selecciona una cita con suficiente margen en el calendario.", "Reserva online y recibe la confirmación por correo."],
  },
} as const;

export type ServicePageSlug = keyof typeof SERVICE_PAGE_DEFINITIONS;

const SERVICE_SLUGS: Record<string, ServicePageSlug> = Object.fromEntries(
  Object.entries(SERVICE_PAGE_DEFINITIONS).map(([slug, value]) => [value.serviceName, slug as ServicePageSlug]),
) as Record<string, ServicePageSlug>;

export function getServicePageSlug(name: string): ServicePageSlug | null {
  return SERVICE_SLUGS[name] ?? null;
}

export function isServicePageSlug(value: string): value is ServicePageSlug {
  return value in SERVICE_PAGE_DEFINITIONS;
}
