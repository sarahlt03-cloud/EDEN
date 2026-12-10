create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    username,
    role,
    club_id,
    active
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'username', null),
    'empleado',
    null,
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (
  id,
  full_name,
  username,
  role,
  club_id,
  active
)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', u.email),
  u.raw_user_meta_data->>'username',
  'empleado',
  null,
  true
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

update public.profiles
set
  role = 'superadmin',
  username = 'edenadmin',
  club_id = null,
  active = true
where id = (
  select u.id
  from auth.users u
  order by u.created_at asc
  limit 1
)
and (select count(*) from auth.users) = 1;
