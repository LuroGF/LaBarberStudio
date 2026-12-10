export function AdminPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" role="status" aria-label="Cargando sección del panel">
      <header className="space-y-3">
        <div className="h-8 w-40 rounded-lg bg-graphite" />
        <div className="h-4 w-72 max-w-full rounded bg-graphite/70" />
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-graphite p-4">
            <div className="h-3 w-16 rounded bg-graphite/70" />
            <div className="mt-3 h-7 w-10 rounded bg-graphite" />
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-graphite p-4 sm:p-5">
        <div className="h-5 w-36 rounded bg-graphite" />
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 border-b border-graphite/70 pb-3 last:border-0 last:pb-0">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-2/5 rounded bg-graphite" />
                <div className="h-3 w-3/5 rounded bg-graphite/70" />
              </div>
              <div className="h-8 w-20 shrink-0 rounded-xl bg-graphite/80" />
            </div>
          ))}
        </div>
      </section>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
