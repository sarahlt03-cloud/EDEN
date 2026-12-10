alter policy "users see own profile"
on public.profiles
using (id = (select auth.uid()));
