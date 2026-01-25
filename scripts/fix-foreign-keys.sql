-- Drop the old foreign key constraint
alter table public.favorite_clubs 
  drop constraint if exists favorite_clubs_user_id_fkey;

-- Add new foreign key pointing to auth.users
alter table public.favorite_clubs 
  add constraint favorite_clubs_user_id_fkey 
  foreign key (user_id) references auth.users(id) on delete cascade;

-- Same for user_submissions
alter table public.user_submissions 
  drop constraint if exists user_submissions_user_id_fkey;

alter table public.user_submissions 
  add constraint user_submissions_user_id_fkey 
  foreign key (user_id) references auth.users(id) on delete cascade;

alter table public.user_submissions 
  drop constraint if exists user_submissions_reviewed_by_fkey;

alter table public.user_submissions 
  add constraint user_submissions_reviewed_by_fkey 
  foreign key (reviewed_by) references auth.users(id) on delete set null;
