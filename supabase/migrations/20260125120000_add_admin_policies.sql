-- migration: add admin RLS policies for CRUD operations
-- purpose: allow admins to insert, update, and delete records in core tables
-- scope: player, coach, clubs, leagues, players_seasons, coaches_seasons, seasons_leagues
-- notes: policies check public.is_admin() for authorization

-- ############################
-- # player admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'player_insert_admin_authenticated') then
    create policy player_insert_admin_authenticated
      on public.player
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'player_update_admin_authenticated') then
    create policy player_update_admin_authenticated
      on public.player
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'player_delete_admin_authenticated') then
    create policy player_delete_admin_authenticated
      on public.player
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # coach admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'coach_insert_admin_authenticated') then
    create policy coach_insert_admin_authenticated
      on public.coach
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'coach_update_admin_authenticated') then
    create policy coach_update_admin_authenticated
      on public.coach
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'coach_delete_admin_authenticated') then
    create policy coach_delete_admin_authenticated
      on public.coach
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # clubs admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'clubs_insert_admin_authenticated') then
    create policy clubs_insert_admin_authenticated
      on public.clubs
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'clubs_update_admin_authenticated') then
    create policy clubs_update_admin_authenticated
      on public.clubs
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'clubs_delete_admin_authenticated') then
    create policy clubs_delete_admin_authenticated
      on public.clubs
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # leagues admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'leagues_insert_admin_authenticated') then
    create policy leagues_insert_admin_authenticated
      on public.leagues
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'leagues_update_admin_authenticated') then
    create policy leagues_update_admin_authenticated
      on public.leagues
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'leagues_delete_admin_authenticated') then
    create policy leagues_delete_admin_authenticated
      on public.leagues
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # players_seasons admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'players_seasons_insert_admin_authenticated') then
    create policy players_seasons_insert_admin_authenticated
      on public.players_seasons
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'players_seasons_update_admin_authenticated') then
    create policy players_seasons_update_admin_authenticated
      on public.players_seasons
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'players_seasons_delete_admin_authenticated') then
    create policy players_seasons_delete_admin_authenticated
      on public.players_seasons
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # coaches_seasons admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'coaches_seasons_insert_admin_authenticated') then
    create policy coaches_seasons_insert_admin_authenticated
      on public.coaches_seasons
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'coaches_seasons_update_admin_authenticated') then
    create policy coaches_seasons_update_admin_authenticated
      on public.coaches_seasons
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'coaches_seasons_delete_admin_authenticated') then
    create policy coaches_seasons_delete_admin_authenticated
      on public.coaches_seasons
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;

-- ############################
-- # seasons_leagues admin policies
-- ############################

do $$ begin
  if not exists (select 1 from pg_policy where polname = 'seasons_leagues_insert_admin_authenticated') then
    create policy seasons_leagues_insert_admin_authenticated
      on public.seasons_leagues
      for insert
      to authenticated
      with check (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'seasons_leagues_update_admin_authenticated') then
    create policy seasons_leagues_update_admin_authenticated
      on public.seasons_leagues
      for update
      to authenticated
      using (public.is_admin());
  end if;

  if not exists (select 1 from pg_policy where polname = 'seasons_leagues_delete_admin_authenticated') then
    create policy seasons_leagues_delete_admin_authenticated
      on public.seasons_leagues
      for delete
      to authenticated
      using (public.is_admin());
  end if;
end $$;
