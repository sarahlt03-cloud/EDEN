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
  'edenadmin',
  'superadmin',
  null,
  true
from auth.users u
where (select count(*) from auth.users) = 1
on conflict (id) do update
set
  full_name = excluded.full_name,
  username = excluded.username,
  role = excluded.role,
  club_id = null,
  active = true;
