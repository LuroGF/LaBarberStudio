-- Estado técnico de la sincronización con el calendario privado de la barbería.
alter table public.appointments
  add column if not exists google_calendar_event_id text unique,
  add column if not exists google_calendar_synced_at timestamptz,
  add column if not exists google_calendar_sync_error text;

create index if not exists appointments_google_calendar_sync
  on public.appointments (google_calendar_event_id)
  where google_calendar_event_id is not null;
