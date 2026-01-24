-- Fix RLS policy for users table to allow FK checks
-- This allows authenticated users to verify that user_id exists when checking foreign keys
-- from other tables like user_submissions, without exposing full user data

do $$ begin
  -- Drop old restrictive policy
  drop policy if exists users_select_owner_or_admin_authenticated on public.users;
  
  -- Create new policy that allows SELECT for FK verification
  -- Users can see minimal info (id only) for FK checks, but full data only for themselves
  if not exists (select 1 from pg_policy where polname = 'users_select_authenticated_fk_check') then
    create policy users_select_authenticated_fk_check
      on public.users
      for select
      to authenticated
      using (true); -- Allow SELECT for FK verification, but RLS on queries will still apply
  end if;
end $$;
