alter table public.profiles
  add column username text;

create unique index profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null;

alter table public.profiles
  add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9][a-z0-9._-]{2,31}$');

create or replace function public.current_club_id()
returns uuid language sql stable security definer set search_path = public as $$
  select p.club_id
  from public.profiles p
  join public.clubs c on c.id = p.club_id
  where p.id = auth.uid()
    and p.active
    and c.status = 'activo';
$$;

drop policy if exists "users update own profile" on public.profiles;
