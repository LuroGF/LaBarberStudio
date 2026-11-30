import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/wordmark";
import { getAuthErrorPath, getEmailOtpType, getSafeAuthNext } from "@/lib/auth-callback";
import { SITE_URL } from "@/lib/site";
import { confirmAuth } from "./actions";

export const metadata: Metadata = {
  title: "Confirmar acceso | LA BARBER STUDIO",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AuthConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; code?: string; next?: string }>;
}) {
  const query = await searchParams;
  const type = getEmailOtpType(query.type ?? null);
  const next = getSafeAuthNext({ next: query.next ?? null, redirectTo: null, origin: SITE_URL });
  const hasToken = Boolean(query.token_hash && type);
  const hasCode = Boolean(query.code);
  if (!hasToken && !hasCode) redirect(getAuthErrorPath(next));

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <section className="rounded-2xl border border-graphite bg-surface p-6 text-center shadow-2xl sm:p-8">
        <Link href="/" aria-label="Volver al inicio"><Wordmark className="text-3xl" /></Link>
        <h1 className="mt-7 text-2xl font-extrabold uppercase">Confirma que eres tú</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Pulsa continuar para validar el enlace y acceder de forma segura.
        </p>
        <form action={confirmAuth} className="mt-7">
          {query.token_hash && <input type="hidden" name="token_hash" value={query.token_hash} />}
          {type && <input type="hidden" name="type" value={type} />}
          {query.code && <input type="hidden" name="code" value={query.code} />}
          <input type="hidden" name="next" value={next} />
          <button className="h-12 w-full rounded-xl bg-gold px-5 text-sm font-extrabold uppercase text-black transition hover:bg-gold-light">
            Continuar
          </button>
        </form>
        <p className="mt-4 text-xs leading-5 text-muted">Este enlace solo puede utilizarse una vez y caduca por seguridad.</p>
      </section>
    </main>
  );
}

