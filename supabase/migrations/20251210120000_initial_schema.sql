-- migration: initial volleyball teams knowledge base schema
-- purpose: create core enums, tables, constraints, indexes, rls, and helper functions aligned with db-plan.md
-- scopes: player, coach, clubs, leagues, seasons relations, favorites, user submissions, ai logs, helper enums/types
-- notes: all tables have rls enabled; policies are granular per role/action; types created before use; no destructive operations

-- ############################
-- # 1. enum types
-- ############################

-- note: if enum already exists, keep existing definition
do $$
begin
  create type player_position as enum (
    'setter',
    'opposite',
    'middle_blocker',
    'outside_hitter',
    'libero',
    'opposite_middle',
    'outside_libero',
    'opposite_outside',
    'unknown'
  );
exception
  when duplicate_object then
    null; -- already present
end;
$$;

do $$
begin
  create type submission_status as enum (
    'pending',
    'accepted',
    'rejected'
  );
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  create type ai_action_type as enum (
    'search',
    'update',
    'analysis',
    'error'
  );
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  create type ai_result_status as enum (
    'success',
    'failure',
    'partial'
  );
exception
  when duplicate_object then null;
end;
$$;

-- ############################
-- # 2. helper functions (needed by table constraints)
-- ############################

-- helper: validate season format "yyyy/yyyy+1"
create or replace function public.validate_season_format(season_text varchar(9))
returns boolean
language plpgsql
immutable
as $$
begin
  return season_text ~ '^[0-9]{4}/[0-9]{4}$'
    and cast(substring(season_text from 1 for 4) as integer) + 1 = cast(substring(season_text from 6 for 4) as integer);
end;
$$;

-- helper: check if current user is admin via auth.users metadata
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1
    from auth.users
    where id = auth.uid()
      and raw_user_meta_data ->> 'role' = 'admin'
  );
end;
$$;

-- helper: cleanup old submissions older than 30 days after decision
create or replace function public.cleanup_old_submissions()
returns void
language plpgsql
as $$
begin
  delete from public.user_submissions
  where status <> 'pending'
    and reviewed_at is not null
    and reviewed_at < now() - interval '30 days';
end;
$$;

-- ############################
-- # 3. tables
-- ############################

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email varchar(320) not null unique,
  password_hash text not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint users_email_format check (email ~* '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$')
);

create unique index if not exists idx_users_email_ci on public.users (lower(email));

-- player master data
create table if not exists public.player (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null,
  surname varchar(100) not null,
  birthday date,
  height integer,
  weight integer,
  attack_reach integer,
  block_reach integer,
  country_code varchar(2) not null,
  position player_position not null,
  constraint player_height_check check (height is null or (height > 0 and height <= 400)),
  constraint player_weight_check check (weight is null or (weight > 0 and weight <= 300)),
  constraint player_attack_reach_check check (attack_reach is null or (attack_reach > 0 and attack_reach <= 400)),
  constraint player_block_reach_check check (block_reach is null or (block_reach > 0 and block_reach <= 400))
);

create index if not exists idx_player_country_code on public.player (country_code);
create index if not exists idx_player_surname on public.player (surname);

-- coach master data
create table if not exists public.coach (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null,
  surname varchar(100) not null,
  country_code varchar(2) not null,
  birthday date,
  player_id uuid references public.player (id) on delete set null
);

create index if not exists idx_coach_player_id on public.coach (player_id);
create index if not exists idx_coach_surname on public.coach (surname);

-- coach_roles reference table
create table if not exists public.coach_roles (
  role_code integer primary key check (role_code >= 1 and role_code <= 8),
  name_pl varchar(50) not null
);

-- clubs master data
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name varchar(200) not null,
  country_code varchar(2) not null,
  city varchar(100),
  logo_url text,
  founded_year integer,
  constraint clubs_founded_year_check check (founded_year is null or (founded_year >= 1800 and founded_year <= extract(year from now())))
);

create index if not exists idx_clubs_country_code on public.clubs (country_code);
create index if not exists idx_clubs_name on public.clubs (name);

-- leagues master data
create table if not exists public.leagues (
  id uuid primary key default gen_random_uuid(),
  name varchar(200) not null,
  country_code varchar(2) not null
);

create index if not exists idx_leagues_country_code on public.leagues (country_code);
create index if not exists idx_leagues_name on public.leagues (name);

-- player-club-season bridge
create table if not exists public.players_seasons (
  player_id uuid not null references public.player (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  season varchar(9) not null,
  jersey_number smallint,
  is_player_changed_the_club boolean not null default false,
  club_in_season smallint not null default 1,
  constraint players_seasons_pk primary key (player_id, club_id, season),
  constraint players_seasons_jersey_check check (jersey_number is null or (jersey_number >= 1 and jersey_number <= 99)),
  constraint players_seasons_season_format check (validate_season_format(season))
);

create index if not exists idx_players_seasons_club_season on public.players_seasons (club_id, season);
create index if not exists idx_players_seasons_player_season on public.players_seasons (player_id, season desc);
create index if not exists idx_players_seasons_jersey_number on public.players_seasons (club_id, season, jersey_number);

-- coach-club-season bridge
create table if not exists public.coaches_seasons (
  coach_id uuid not null references public.coach (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  season varchar(9) not null,
  role integer not null references public.coach_roles (role_code) on delete restrict,
  club_in_season smallint not null default 1,
  constraint coaches_seasons_pk primary key (coach_id, club_id, season, club_in_season),
  constraint coaches_seasons_season_format check (validate_season_format(season))
);

create index if not exists idx_coaches_seasons_club_season on public.coaches_seasons (club_id, season);
create index if not exists idx_coaches_seasons_coach_season on public.coaches_seasons (coach_id, season desc);

-- club-league-season bridge
create table if not exists public.seasons_leagues (
  club_id uuid not null references public.clubs (id) on delete cascade,
  league_id uuid not null references public.leagues (id) on delete cascade,
  season varchar(9) not null,
  constraint seasons_leagues_pk primary key (club_id, league_id, season),
  constraint seasons_leagues_unique unique (club_id, season, league_id),
  constraint seasons_leagues_season_format check (validate_season_format(season))
);

create index if not exists idx_seasons_leagues_season_league on public.seasons_leagues (season, league_id);
create index if not exists idx_seasons_leagues_club_season on public.seasons_leagues (club_id, season);

-- user favorite clubs
create table if not exists public.favorite_clubs (
  user_id uuid not null references public.users (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  constraint favorite_clubs_pk primary key (user_id, club_id),
  constraint favorite_clubs_unique unique (user_id, club_id)
);

create index if not exists idx_favorite_clubs_user_id on public.favorite_clubs (user_id);
create index if not exists idx_favorite_clubs_club_id on public.favorite_clubs (club_id);

-- user submissions
create table if not exists public.user_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  submission_data jsonb not null,
  status submission_status not null default 'pending',
  created_at timestamp with time zone not null default now(),
  reviewed_at timestamp with time zone,
  reviewed_by uuid references public.users (id) on delete set null,
  rejection_reason text
);

create index if not exists idx_user_submissions_user_id on public.user_submissions (user_id);
create index if not exists idx_user_submissions_status on public.user_submissions (status);
create index if not exists idx_user_submissions_created_at on public.user_submissions (created_at desc);
create index if not exists idx_user_submissions_gin_data on public.user_submissions using gin (submission_data);

-- ai logs
create table if not exists public.ai_logs (
  id uuid primary key default gen_random_uuid(),
  action_type ai_action_type not null,
  source_url text,
  source_type varchar(100),
  result_status ai_result_status not null,
  result_data jsonb,
  created_at timestamp with time zone not null default now(),
  execution_time_ms integer,
  constraint ai_logs_execution_time_check check (execution_time_ms is null or execution_time_ms >= 0)
);

create index if not exists idx_ai_logs_created_at on public.ai_logs (created_at desc);
create index if not exists idx_ai_logs_action_type on public.ai_logs (action_type);
create index if not exists idx_ai_logs_result_status on public.ai_logs (result_status);
create index if not exists idx_ai_logs_gin_data on public.ai_logs using gin (result_data);

-- ############################
-- # 4. rls enablement
-- ############################

alter table public.users enable row level security;
alter table public.player enable row level security;
alter table public.coach enable row level security;
alter table public.coach_roles enable row level security;
alter table public.clubs enable row level security;
alter table public.leagues enable row level security;
alter table public.players_seasons enable row level security;
alter table public.coaches_seasons enable row level security;
alter table public.seasons_leagues enable row level security;
alter table public.favorite_clubs enable row level security;
alter table public.user_submissions enable row level security;
alter table public.ai_logs enable row level security;

-- ############################
-- # 5. rls policies
-- ############################

-- users policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'users_select_owner_or_admin_authenticated') then
    create policy users_select_owner_or_admin_authenticated
      on public.users
      for select
      to authenticated
      using (auth.uid() = id or public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'users_select_owner_or_admin_anon') then
    create policy users_select_owner_or_admin_anon
      on public.users
      for select
      to anon
      using (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'users_update_owner_only_authenticated') then
    create policy users_update_owner_only_authenticated
      on public.users
      for update
      to authenticated
      using (auth.uid() = id);
  end if;

  if not exists (select 1 from pg_policy where polname = 'users_update_owner_only_anon') then
    create policy users_update_owner_only_anon
      on public.users
      for update
      to anon
      using (false);
  end if;
end $$;

-- player policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'player_select_public_anon') then
    create policy player_select_public_anon
      on public.player
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'player_select_public_authenticated') then
    create policy player_select_public_authenticated
      on public.player
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- coach policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'coach_select_public_anon') then
    create policy coach_select_public_anon
      on public.coach
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'coach_select_public_authenticated') then
    create policy coach_select_public_authenticated
      on public.coach
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- coach_roles policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'coach_roles_select_public_anon') then
    create policy coach_roles_select_public_anon
      on public.coach_roles
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'coach_roles_select_public_authenticated') then
    create policy coach_roles_select_public_authenticated
      on public.coach_roles
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- clubs policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'clubs_select_public_anon') then
    create policy clubs_select_public_anon
      on public.clubs
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'clubs_select_public_authenticated') then
    create policy clubs_select_public_authenticated
      on public.clubs
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- leagues policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'leagues_select_public_anon') then
    create policy leagues_select_public_anon
      on public.leagues
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'leagues_select_public_authenticated') then
    create policy leagues_select_public_authenticated
      on public.leagues
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- players_seasons policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'players_seasons_select_public_anon') then
    create policy players_seasons_select_public_anon
      on public.players_seasons
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'players_seasons_select_public_authenticated') then
    create policy players_seasons_select_public_authenticated
      on public.players_seasons
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- coaches_seasons policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'coaches_seasons_select_public_anon') then
    create policy coaches_seasons_select_public_anon
      on public.coaches_seasons
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'coaches_seasons_select_public_authenticated') then
    create policy coaches_seasons_select_public_authenticated
      on public.coaches_seasons
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- seasons_leagues policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'seasons_leagues_select_public_anon') then
    create policy seasons_leagues_select_public_anon
      on public.seasons_leagues
      for select
      to anon
      using (true);
  end if;

  if not exists (select 1 from pg_policy where polname = 'seasons_leagues_select_public_authenticated') then
    create policy seasons_leagues_select_public_authenticated
      on public.seasons_leagues
      for select
      to authenticated
      using (true);
  end if;
end $$;

-- favorite_clubs policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_select_owner_authenticated') then
    create policy favorite_clubs_select_owner_authenticated
      on public.favorite_clubs
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_insert_owner_authenticated') then
    create policy favorite_clubs_insert_owner_authenticated
      on public.favorite_clubs
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_delete_owner_authenticated') then
    create policy favorite_clubs_delete_owner_authenticated
      on public.favorite_clubs
      for delete
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_select_owner_anon') then
    create policy favorite_clubs_select_owner_anon
      on public.favorite_clubs
      for select
      to anon
      using (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_insert_owner_anon') then
    create policy favorite_clubs_insert_owner_anon
      on public.favorite_clubs
      for insert
      to anon
      with check (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'favorite_clubs_delete_owner_anon') then
    create policy favorite_clubs_delete_owner_anon
      on public.favorite_clubs
      for delete
      to anon
      using (false);
  end if;
end $$;

-- user_submissions policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'user_submissions_select_owner_or_admin_authenticated') then
    create policy user_submissions_select_owner_or_admin_authenticated
      on public.user_submissions
      for select
      to authenticated
      using (auth.uid() = user_id or public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'user_submissions_insert_owner_authenticated') then
    create policy user_submissions_insert_owner_authenticated
      on public.user_submissions
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policy where polname = 'user_submissions_update_admin_authenticated') then
    create policy user_submissions_update_admin_authenticated
      on public.user_submissions
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'user_submissions_select_owner_or_admin_anon') then
    create policy user_submissions_select_owner_or_admin_anon
      on public.user_submissions
      for select
      to anon
      using (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'user_submissions_insert_owner_anon') then
    create policy user_submissions_insert_owner_anon
      on public.user_submissions
      for insert
      to anon
      with check (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'user_submissions_update_admin_anon') then
    create policy user_submissions_update_admin_anon
      on public.user_submissions
      for update
      to anon
      using (false);
  end if;
end $$;

-- ai_logs policies
do $$ begin
  if not exists (select 1 from pg_policy where polname = 'ai_logs_select_admin_authenticated') then
    create policy ai_logs_select_admin_authenticated
      on public.ai_logs
      for select
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'ai_logs_insert_admin_authenticated') then
    create policy ai_logs_insert_admin_authenticated
      on public.ai_logs
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'ai_logs_select_admin_anon') then
    create policy ai_logs_select_admin_anon
      on public.ai_logs
      for select
      to anon
      using (false);
  end if;

  if not exists (select 1 from pg_policy where polname = 'ai_logs_insert_admin_anon') then
    create policy ai_logs_insert_admin_anon
      on public.ai_logs
      for insert
      to anon
      with check (false);
  end if;
end $$;

-- ############################
-- # 6. reference data
-- ############################

insert into public.coach_roles (role_code, name_pl) values
  (1, 'główny trener'),
  (2, 'asystent trenera'),
  (3, 'trener przygotowania fizycznego'),
  (4, 'trener analityk'),
  (5, 'trener bramkarzy'),
  (6, 'trener młodzieżowy'),
  (7, 'fizjoterapeuta'),
  (8, 'inna rola')
on conflict (role_code) do nothing;

