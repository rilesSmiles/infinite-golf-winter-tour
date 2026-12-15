-- Winter Tour 2027: initial schema.
-- Boards are calculated from approved rounds (see src/lib/tour.ts), never stored.

create type member_status as enum ('none', 'pending', 'confirmed', 'declined');
create type round_status as enum ('posted', 'in_review', 'rejected', 'hidden');
create type staff_role as enum ('reviewer', 'admin');

-- One row per player profile, keyed to the Supabase Auth user.
create table public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  display_style text not null check (display_style in ('name', 'instagram')),
  first_name text not null,
  last_initial text,
  instagram_handle text,
  display_name text not null,
  member_status member_status not null default 'none',
  show_on_boards boolean not null check (show_on_boards),
  age_confirmed boolean not null check (age_confirmed),
  newsletter_opt_in boolean not null default false,
  newsletter_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.courses (
  id bigint generated always as identity primary key,
  name text not null unique, -- as GSPro shows it
  course_of_month text unique, -- 'YYYY-MM' when it is that month's course
  active boolean not null default true
);

create table public.majors (
  id bigint generated always as identity primary key,
  name text not null,
  starts_on date not null,
  ends_on date not null,
  course_id bigint references public.courses (id),
  night_only boolean not null default false
);

create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (id) on delete cascade,
  course_id bigint not null references public.courses (id),
  score smallint not null check (score between 20 and 200),
  holes smallint not null check (holes in (9, 18)),
  played_on date not null,
  start_hour smallint not null check (start_hour between 0 and 23),
  photo_path text not null, -- private storage bucket "scorecards"
  photo_hash text, -- duplicate-photo check
  ai_read jsonb, -- what the scorecard agent read, with confidence per field
  status round_status not null default 'in_review',
  flag_reasons text[] not null default '{}',
  staff_note text,
  replaces_round uuid references public.rounds (id),
  posted_at timestamptz not null default now()
);
create index rounds_board_idx on public.rounds (status, played_on, course_id);
create index rounds_player_idx on public.rounds (player_id);
create unique index rounds_photo_hash_idx on public.rounds (photo_hash) where photo_hash is not null;

create table public.staff (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  role staff_role not null default 'reviewer'
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor text not null, -- staff user id, or 'agent'
  action text not null,
  round_id uuid references public.rounds (id),
  player_id uuid references public.players (id),
  note text,
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values
  ('auto_post', 'false'),          -- off until the reader is proven on real photos
  ('low_score_floor', '64'),
  ('iron_man_daily_cap', '2');

insert into public.majors (name, starts_on, ends_on, night_only) values
  ('Frost Delay Invitational', '2027-01-25', '2027-01-31', false),
  ('Minus Thirty Open', '2027-02-15', '2027-02-21', false),
  ('Night Owl Classic', '2027-03-15', '2027-03-21', true),
  ('Tour Championship', '2027-04-05', '2027-04-11', false);

-- Row level security: players see and change only their own data; staff see everything.
alter table public.players enable row level security;
alter table public.rounds enable row level security;
alter table public.staff enable row level security;
alter table public.audit_log enable row level security;
alter table public.settings enable row level security;
alter table public.courses enable row level security;
alter table public.majors enable row level security;

create function public.is_staff() returns boolean
  language sql stable security definer set search_path = public
  as $$ select exists (select 1 from public.staff where id = (select auth.uid())) $$;

create policy "players read own" on public.players for select using (id = (select auth.uid()) or public.is_staff());
create policy "players insert own" on public.players for insert with check (id = (select auth.uid()) and member_status in ('none', 'pending'));
create policy "players or staff update" on public.players for update using (id = (select auth.uid()) or public.is_staff());

create policy "rounds read own" on public.rounds for select using (player_id = (select auth.uid()) or public.is_staff());
create policy "rounds insert own" on public.rounds for insert with check (player_id = (select auth.uid()) and status = 'in_review');
create policy "staff update rounds" on public.rounds for update using (public.is_staff());

create policy "staff read staff" on public.staff for select using (public.is_staff());
create policy "staff read audit" on public.audit_log for select using (public.is_staff());
create policy "anyone reads settings" on public.settings for select using (true);
create policy "staff change settings" on public.settings for update using (public.is_staff());
create policy "anyone reads courses" on public.courses for select using (true);
create policy "staff insert courses" on public.courses for insert with check (public.is_staff());
create policy "staff update courses" on public.courses for update using (public.is_staff());
create policy "anyone reads majors" on public.majors for select using (true);
create policy "staff update majors" on public.majors for update using (public.is_staff());

-- Players can't promote themselves to member; only staff can confirm.
create function public.guard_member_status() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if new.member_status = 'confirmed' and old.member_status <> 'confirmed' and not public.is_staff() then
    raise exception 'Only staff can confirm a membership';
  end if;
  return new;
end $$;
create trigger players_member_guard before update on public.players
  for each row execute function public.guard_member_status();

-- Public board data only: no emails, no photos.
create function public.board_rounds()
  returns table (id uuid, player_id uuid, display_name text, member boolean, course text, score smallint, holes smallint, played_on date, start_hour smallint, posted_at timestamptz)
  language sql stable security definer set search_path = public as $$
  select r.id, r.player_id, p.display_name, p.member_status = 'confirmed', c.name, r.score, r.holes, r.played_on, r.start_hour, r.posted_at
  from public.rounds r
  join public.players p on p.id = r.player_id
  join public.courses c on c.id = r.course_id
  where r.status = 'posted'
$$;
grant execute on function public.board_rounds() to anon, authenticated;

-- Private photo bucket: players upload to their own folder; only they and staff can read.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('scorecards', 'scorecards', false, 10485760, array['image/jpeg','image/png','image/webp','image/heic']);
create policy "upload own scorecards" on storage.objects for insert to authenticated
  with check (bucket_id = 'scorecards' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "read own scorecards" on storage.objects for select to authenticated
  using (bucket_id = 'scorecards' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_staff()));
