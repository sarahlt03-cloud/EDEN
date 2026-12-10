-- Tabla de invitaciones para registrar nuevos trabajadores
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  email text not null,
  full_name text not null,
  token text not null unique,
  role public.app_role not null default 'empleado',
  accepted boolean not null default false,
  accepted_by uuid references auth.users(id),
  accepted_at timestamptz,
  expires_at timestamptz not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Solo una invitación pendiente por email y club
create unique index unique_pending_invitation
  on public.invitations (club_id, email) where not accepted;

-- Índices para búsquedas rápidas
create index idx_invitations_club_id on public.invitations(club_id);
create index idx_invitations_email on public.invitations(email);
create index idx_invitations_token on public.invitations(token);
create index idx_invitations_accepted on public.invitations(accepted);

-- RLS: Solo usuarios autenticados pueden ver invitaciones de su club
alter table public.invitations enable row level security;

create policy "managers_can_view_club_invitations" on public.invitations
  for select
  using (
    auth.uid() is not null and
    club_id in (
      select club_id from public.profiles 
      where id = auth.uid() and role in ('superadmin', 'administrador')
    )
  );

create policy "managers_can_create_invitations" on public.invitations
  for insert
  with check (
    auth.uid() is not null and
    club_id in (
      select club_id from public.profiles 
      where id = auth.uid() and role in ('superadmin', 'administrador')
    )
  );

-- Las invitaciones se aceptan solo desde el servidor (service role), sin política pública de UPDATE
grant select, insert, update, delete on public.invitations to service_role;
notify pgrst, 'reload schema';
