-- Fix RLS policies for profiles table to allow basic operations
-- This migration fixes permission denied errors for authenticated users

-- Allow users to see their own profile
create policy "users can see their profile" on public.profiles 
  for select using (id = auth.uid());

-- Allow users to update their own profile
create policy "users can update their profile" on public.profiles 
  for update using (id = auth.uid()) 
  with check (id = auth.uid());

-- Create a helper function that users can call to update their username
create or replace function public.update_own_username(p_username text)
returns void as $$
begin
  if p_username ~ '^[a-z0-9][a-z0-9._-]{2,31}$' then
    update public.profiles
    set username = p_username,
        updated_at = now()
    where id = auth.uid();
  else
    raise exception 'Invalid username format';
  end if;
end;
$$ language plpgsql security definer;

-- Create a helper function to add username to existing profiles
create or replace function public.ensure_profile_has_username()
returns table(id uuid, username text, full_name text) as $$
begin
  return query
  update public.profiles
  set username = coalesce(username, concat('user_', substring(id::text, 1, 8)))
  where username is null
  returning profiles.id, profiles.username, profiles.full_name;
end;
$$ language plpgsql security definer;

-- Run the fix immediately for development
-- This ensures all existing profiles have usernames
select ensure_profile_has_username();
