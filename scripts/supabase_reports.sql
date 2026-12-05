-- Meldungen aus der App ("Fehler melden", "Lauf fehlt?")
-- Im Supabase-Fenster "SQL Editor" einfügen und auf "Run" klicken.
-- Die App darf nur NEUE Meldungen senden (insert), aber keine lesen, ändern oder löschen.

create table if not exists public.reports (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  type       text not null check (type in ('fehler', 'fehlt')),
  status     text not null default 'neu' check (status = 'neu'),
  race       text check (char_length(race) <= 120),
  race_name  text check (char_length(race_name) <= 200),
  kind       text check (char_length(kind) <= 80),
  name       text check (char_length(name) <= 200),
  place      text check (char_length(place) <= 200),
  date       text check (char_length(date) <= 20),
  link       text check (char_length(link) <= 500),
  text       text check (char_length(text) <= 2000),
  created    text check (char_length(created) <= 40)
);

alter table public.reports enable row level security;

drop policy if exists "App darf melden" on public.reports;
create policy "App darf melden"
  on public.reports
  for insert
  to anon
  with check (true);

-- Lesen, Ändern, Löschen: für anon keine Regel = nicht erlaubt.

-- Nachtrag (Feedback aus den Einstellungen): die Art "feedback" zulassen.
-- Wer die Tabelle schon angelegt hat, führt nur diese zwei Zeilen aus:
alter table public.reports drop constraint if exists reports_type_check;
alter table public.reports add constraint reports_type_check check (type in ('fehler', 'fehlt', 'feedback'));

-- Nachtrag 05.12.2026 (Spam-Bremse): Wer den öffentlichen Schlüssel aus der App nimmt, könnte massenhaft Meldungen schicken.
-- Diese Regel lehnt neue Meldungen ab, wenn in den letzten 10 Minuten schon 30 oder in den letzten 24 Stunden schon 300 eingegangen sind.
-- Die App zeigt dann den Text zum Kopieren an (wie bei fehlender Verbindung). Einmal im SQL Editor ausführen.
create index if not exists reports_created_at on public.reports (created_at);

create or replace function public.reports_bremse() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.reports where created_at > now() - interval '10 minutes') >= 30
     or (select count(*) from public.reports where created_at > now() - interval '24 hours') >= 300 then
    raise exception 'Zu viele Meldungen, bitte später erneut versuchen' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke all on function public.reports_bremse() from public, anon, authenticated;
drop trigger if exists reports_bremse on public.reports;
create trigger reports_bremse before insert on public.reports
  for each row execute function public.reports_bremse();

-- Nachtrag 05.12.2026 (Wach-Signal): Supabase hat das kostenlose Projekt trotz nächtlicher Lesezugriffe wegen Inaktivität pausiert.
-- Die Nachtsicherung schreibt deshalb jede Nacht einen Zeitstempel in diese kleine Tabelle. Die App kann sie weder lesen noch beschreiben
-- (keine Regel für anon), nur der geheime Schlüssel der Nachtsicherung.
create table if not exists public.wach (
  id      int primary key,
  zuletzt timestamptz not null default now()
);
alter table public.wach enable row level security;
