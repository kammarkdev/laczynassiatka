-- Add INSERT/UPDATE policies for admins on clubs
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'clubs_insert_admin') THEN
    CREATE POLICY clubs_insert_admin
      ON public.clubs
      FOR INSERT
      TO authenticated
      WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'clubs_update_admin') THEN
    CREATE POLICY clubs_update_admin
      ON public.clubs
      FOR UPDATE
      TO authenticated
      USING (is_admin());
  END IF;
END $$;

-- Add INSERT/UPDATE policies for admins on leagues
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'leagues_insert_admin') THEN
    CREATE POLICY leagues_insert_admin
      ON public.leagues
      FOR INSERT
      TO authenticated
      WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'leagues_update_admin') THEN
    CREATE POLICY leagues_update_admin
      ON public.leagues
      FOR UPDATE
      TO authenticated
      USING (is_admin());
  END IF;
END $$;

-- Add INSERT/UPDATE policies for admins on player
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'player_insert_admin') THEN
    CREATE POLICY player_insert_admin
      ON public.player
      FOR INSERT
      TO authenticated
      WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'player_update_admin') THEN
    CREATE POLICY player_update_admin
      ON public.player
      FOR UPDATE
      TO authenticated
      USING (is_admin());
  END IF;
END $$;

-- Add INSERT/UPDATE policies for admins on players_seasons
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'players_seasons_insert_admin') THEN
    CREATE POLICY players_seasons_insert_admin
      ON public.players_seasons
      FOR INSERT
      TO authenticated
      WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'players_seasons_update_admin') THEN
    CREATE POLICY players_seasons_update_admin
      ON public.players_seasons
      FOR UPDATE
      TO authenticated
      USING (is_admin());
  END IF;
END $$;

-- Add INSERT/UPDATE policies for admins on seasons_leagues
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'seasons_leagues_insert_admin') THEN
    CREATE POLICY seasons_leagues_insert_admin
      ON public.seasons_leagues
      FOR INSERT
      TO authenticated
      WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'seasons_leagues_update_admin') THEN
    CREATE POLICY seasons_leagues_update_admin
      ON public.seasons_leagues
      FOR UPDATE
      TO authenticated
      USING (is_admin());
  END IF;
END $$;
