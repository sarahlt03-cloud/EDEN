create extension if not exists "pgcrypto";

create type public.club_status as enum ('activo', 'suspendido');
create type public.app_role as enum ('superadmin', 'administrador', 'empleado');
create type public.stock_movement_type as enum ('entrada', 'salida', 'ajuste', 'venta', 'compra');
create type public.purchase_status as enum ('borrador', 'pedido', 'recibido', 'cancelado');
create type public.member_status as enum ('activo', 'pendiente', 'inactivo');

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status public.club_status not null default 'activo',
  address text,
  phone text,
  email text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  role public.app_role not null default 'empleado',
  full_name text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  name text not null,
  contact_name text,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  name text not null,
  sku text,
  category text,
  price numeric(12,2) not null default 0,
  cost_price numeric(12,2) not null default 0,
  stock integer not null default 0,
  minimum_stock integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  movement_type public.stock_movement_type not null,
  quantity integer not null,
  unit_cost numeric(12,2),
  reference text,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  supplier_id uuid references public.suppliers(id),
  status public.purchase_status not null default 'borrador',
  reference text,
  notes text,
  subtotal numeric(12,2) not null default 0,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  received_at timestamptz
);

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  unit_cost numeric(12,2) not null check (unit_cost >= 0),
  created_at timestamptz not null default now()
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  sold_by uuid references public.profiles(id),
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  payment_method text not null default 'efectivo',
  notes text,
  created_at timestamptz not null default now()
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  category text not null,
  concept text not null,
  amount numeric(12,2) not null check (amount >= 0),
  expense_date date not null default current_date,
  receipt_url text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.shifts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  employee_id uuid not null references public.profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.time_entries (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  employee_id uuid not null references public.profiles(id) on delete cascade,
  clock_in timestamptz not null default now(),
  clock_out timestamptz,
  created_at timestamptz not null default now(),
  check (clock_out is null or clock_out >= clock_in)
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  member_number text,
  status public.member_status not null default 'activo',
  joined_at date not null default current_date,
  fee_due_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs(id) on delete cascade,
  user_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index on public.products(club_id);
create index on public.sales(club_id, created_at);
create index on public.expenses(club_id, expense_date);
create index on public.shifts(club_id, starts_at);
create index on public.members(club_id);
create index on public.activity_logs(club_id, created_at);

create or replace function public.is_superadmin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'superadmin' and active
  );
$$;

create or replace function public.current_club_id()
returns uuid language sql stable security definer set search_path = public as $$
  select club_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_club_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'administrador' and active
  );
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.clubs enable row level security;
alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.expenses enable row level security;
alter table public.shifts enable row level security;
alter table public.time_entries enable row level security;
alter table public.members enable row level security;
alter table public.activity_logs enable row level security;

create policy "superadmin all clubs" on public.clubs for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "club sees own club" on public.clubs for select using (id = public.current_club_id());
create policy "admins update own club" on public.clubs for update using (id = public.current_club_id() and public.is_club_admin()) with check (id = public.current_club_id() and public.is_club_admin());

create policy "superadmin profiles" on public.profiles for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "users see own profile" on public.profiles for select using (id = (select auth.uid()));
create policy "users update own profile" on public.profiles for update using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "club admins see club profiles" on public.profiles for select using (club_id = public.current_club_id() and public.is_club_admin());

create policy "club supplier access" on public.suppliers for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club product access" on public.products for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club stock access" on public.stock_movements for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club purchase access" on public.purchases for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club purchase item access" on public.purchase_items for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club sale access" on public.sales for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club sale item access" on public.sale_items for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club expense access" on public.expenses for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club shift access" on public.shifts for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club time entry access" on public.time_entries for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club member access" on public.members for all using (club_id = public.current_club_id() or public.is_superadmin()) with check (club_id = public.current_club_id() or public.is_superadmin());
create policy "club audit access" on public.activity_logs for select using (club_id = public.current_club_id() or public.is_superadmin());
create policy "authenticated inserts audit" on public.activity_logs for insert with check (club_id = public.current_club_id() or public.is_superadmin());

insert into storage.buckets(id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "receipts club read" on storage.objects for select using (
  bucket_id = 'receipts' and (public.is_superadmin() or (storage.foldername(name))[1] = public.current_club_id()::text)
);
create policy "receipts club write" on storage.objects for insert with check (
  bucket_id = 'receipts' and (public.is_superadmin() or (storage.foldername(name))[1] = public.current_club_id()::text)
);
