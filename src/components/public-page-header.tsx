import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";

export function PublicPageHeader() {
  return (
    <header className="border-b border-white/10 px-5 py-4 sm:px-8 sm:py-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Link href="/" aria-label="Volver al inicio"><Wordmark className="text-[1.1rem] sm:text-[1.3rem]" /></Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="hidden items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted transition hover:text-white sm:inline-flex"><ArrowLeft size={15} /> Inicio</Link>
          <Link href="/reservar" className="inline-flex h-10 items-center rounded-full bg-gold px-4 text-xs font-extrabold uppercase tracking-wide text-black transition hover:bg-gold-light">Reservar</Link>
        </div>
      </div>
    </header>
  );
}
