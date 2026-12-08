"use client";

import { useActionState } from "react";
import { syncGoogleCalendar } from "./actions";
import { btnPrimary } from "@/lib/ui";
import type { ActionState } from "@/lib/types";

export function CalendarSync() {
  const [state, action, pending] = useActionState<ActionState, FormData>(() => syncGoogleCalendar(), {});
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm leading-6 text-muted">Carga en Google Calendar las citas futuras que se crearon antes de activar la sincronización. Las nuevas citas se añadirán automáticamente.</p>
      {state.error && <p role="alert" className="text-sm font-semibold">✕ {state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-muted">✓ {state.ok}</p>}
      <button disabled={pending} className={btnPrimary}>{pending ? "SINCRONIZANDO…" : "SINCRONIZAR CITAS EXISTENTES"}</button>
    </form>
  );
}
