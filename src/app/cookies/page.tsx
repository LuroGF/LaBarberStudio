import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal-page-shell";
import { CookieSettingsLink } from "@/components/cookie-consent";

export const metadata: Metadata = {
  title: "Cookies | LA BARBER STUDIO",
  description: "Información sobre cookies, almacenamiento técnico, analítica y contenido externo en LA BARBER STUDIO.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/cookies" },
  openGraph: { title: "Cookies | LA BARBER STUDIO", description: "Información sobre cookies, almacenamiento técnico, analítica y contenido externo en LA BARBER STUDIO.", url: "/cookies" },
};

export default function Page() {
  return (
    <LegalPageShell eyebrow="Preferencias" title="Política de cookies">
      <section><h2>1. Qué utilizamos</h2><p>La aplicación utiliza almacenamiento técnico imprescindible para mantener sesiones seguras del área de clientes y administración. También guarda localmente la elección de privacidad para no volver a preguntarla en cada visita.</p></section>
      <section><h2>2. Almacenamiento necesario</h2><p>Las cookies de autenticación de Supabase se crean cuando una persona inicia sesión. Son necesarias para identificar la sesión y proteger las zonas privadas; no se utilizan para publicidad.</p></section>
      <section><h2>3. Analítica opcional</h2><p>Google Analytics solo se carga si lo autorizas. Utiliza identificadores como <code>_ga</code> para medir visitas, navegación y reservas completadas. No enviamos a Google nombres, teléfonos, correos ni observaciones de las citas. La información se usa para mejorar la web y el proceso de reserva.</p></section>
      <section><h2>4. Contenido externo</h2><p>El mapa de Google Maps permanece bloqueado hasta que el visitante lo autoriza. Al aceptarlo, Google puede recibir información técnica como la dirección IP y aplicar sus propias tecnologías conforme a sus políticas.</p></section>
      <section><h2>5. Cambiar la elección</h2><p>Puedes aceptar, rechazar o modificar por separado Analytics y el contenido externo en cualquier momento. Al retirar el permiso de analítica, la aplicación bloquea nuevas mediciones y elimina sus cookies accesibles en este dominio.</p><CookieSettingsLink className="mt-5 h-11 rounded-full border border-gold/50 px-5 text-xs font-bold uppercase text-gold-light transition hover:border-gold" /></section>
      <section><h2>6. Configuración del navegador</h2><p>También puedes eliminar cookies y datos locales desde la configuración del navegador. Si bloqueas el almacenamiento estrictamente necesario, el acceso a la cuenta puede dejar de funcionar correctamente.</p></section>
      <p className="border-t border-white/10 pt-6 text-xs">Última actualización: 29 de noviembre de 2026.</p>
    </LegalPageShell>
  );
}
