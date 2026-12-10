alter table public.clubs
  add column currency text not null default 'EUR'
  check (currency ~ '^[A-Z]{3}$');

alter table public.products
  add column unit text not null default 'unit'
  check (length(trim(unit)) between 1 and 24);

alter table public.products
  alter column stock type numeric(12,3) using stock::numeric,
  alter column minimum_stock type numeric(12,3) using minimum_stock::numeric,
  alter column price type numeric(14,4) using price::numeric,
  alter column cost_price type numeric(14,4) using cost_price::numeric;

alter table public.stock_movements
  alter column quantity type numeric(12,3) using quantity::numeric,
  alter column unit_cost type numeric(14,4) using unit_cost::numeric;

alter table public.purchase_items
  alter column quantity type numeric(12,3) using quantity::numeric,
  alter column unit_cost type numeric(14,4) using unit_cost::numeric;

alter table public.sale_items
  alter column quantity type numeric(12,3) using quantity::numeric,
  alter column unit_price type numeric(14,4) using unit_price::numeric;

alter table public.purchases
  alter column subtotal type numeric(14,4) using subtotal::numeric;

alter table public.sales
  alter column subtotal type numeric(14,4) using subtotal::numeric,
  alter column discount type numeric(14,4) using discount::numeric,
  alter column total type numeric(14,4) using total::numeric;

alter table public.sales
  add column external_reference text,
  add column customer_name text,
  add column seller_name text,
  add column member_id uuid references public.members(id) on delete set null,
  add column tax numeric(14,4) not null default 0,
  add column status text not null default 'completed';

create unique index sales_club_external_reference_unique
  on public.sales (club_id, external_reference)
  where external_reference is not null;

alter table public.expenses
  alter column amount type numeric(14,4) using amount::numeric;

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create unique index product_categories_club_name_unique
  on public.product_categories (club_id, lower(name));

insert into public.product_categories (club_id, name)
select distinct p.club_id, trim(p.category)
from public.products p
where p.category is not null
  and length(trim(p.category)) > 0
  and not exists (
    select 1
    from public.product_categories pc
    where pc.club_id = p.club_id
      and lower(pc.name) = lower(trim(p.category))
  );

create index product_categories_club_active_idx
  on public.product_categories (club_id, active, name);

alter table public.product_categories enable row level security;

create policy "club users read own product categories"
on public.product_categories for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

create policy "club managers manage product categories"
on public.product_categories for all
using (
  club_id = (select public.current_club_id())
  and (select public.is_club_admin())
)
with check (
  club_id = (select public.current_club_id())
  and (select public.is_club_admin())
);

drop policy if exists "club product access" on public.products;

create policy "club users read own products"
on public.products for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

create policy "club managers manage products"
on public.products for all
using (
  club_id = (select public.current_club_id())
  and (select public.is_club_admin())
)
with check (
  club_id = (select public.current_club_id())
  and (select public.is_club_admin())
);

drop policy if exists "club stock access" on public.stock_movements;

create policy "club users read stock movements"
on public.stock_movements for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

drop policy if exists "club sale access" on public.sales;
drop policy if exists "club sale item access" on public.sale_items;

create policy "club users read sales"
on public.sales for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

create policy "club users read sale items"
on public.sale_items for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

create or replace function public.create_product_with_opening_stock(
  p_name text,
  p_sku text,
  p_category_id uuid,
  p_price numeric,
  p_cost_price numeric,
  p_unit text,
  p_minimum_stock numeric,
  p_opening_stock numeric
) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_club_id uuid;
  v_category_name text;
  v_product_id uuid;
begin
  v_club_id := public.current_club_id();
  if v_club_id is null or not public.is_club_admin() then
    raise exception 'Solo Manager puede añadir productos';
  end if;
  if length(trim(p_name)) not between 2 and 120 then
    raise exception 'Nombre de producto no válido';
  end if;
  if p_price is null or p_price < 0
     or p_cost_price is null or p_cost_price < 0
     or p_minimum_stock is null or p_minimum_stock < 0
     or p_opening_stock is null or p_opening_stock < 0 then
    raise exception 'Precio o stock no válido';
  end if;
  if length(trim(p_unit)) not between 1 and 24 then
    raise exception 'Unidad no válida';
  end if;

  select name into v_category_name
  from public.product_categories
  where id = p_category_id
    and club_id = v_club_id
    and active;
  if v_category_name is null then
    raise exception 'Categoría no encontrada';
  end if;

  insert into public.products (
    club_id, name, sku, category, price, cost_price, stock,
    minimum_stock, unit, active
  ) values (
    v_club_id, trim(p_name), nullif(trim(p_sku), ''), v_category_name,
    p_price, p_cost_price, p_opening_stock, p_minimum_stock, trim(p_unit), true
  )
  returning id into v_product_id;

  if p_opening_stock > 0 then
    insert into public.stock_movements (
      club_id, product_id, movement_type, quantity, reference, notes, created_by
    ) values (
      v_club_id, v_product_id, 'entrada', p_opening_stock,
      'stock_inicial', 'Stock inicial del producto', auth.uid()
    );
  end if;

  insert into public.activity_logs (
    club_id, user_id, action, entity_type, entity_id
  ) values (
    v_club_id, auth.uid(), 'crear_producto', 'producto', v_product_id::text
  );

  return v_product_id;
end;
$$;

revoke all on function public.create_product_with_opening_stock(
  text, text, uuid, numeric, numeric, text, numeric, numeric
) from public, anon;
grant execute on function public.create_product_with_opening_stock(
  text, text, uuid, numeric, numeric, text, numeric, numeric
) to authenticated;

create or replace function public.register_sale(
  p_items jsonb,
  p_discount numeric default 0,
  p_payment_method text default 'efectivo',
  p_notes text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_club_id uuid;
  v_sale_id uuid;
  v_item jsonb;
  v_product record;
  v_quantity numeric(12,3);
  v_subtotal numeric(14,4) := 0;
  v_total numeric(14,4);
begin
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'La venta debe incluir al menos un producto';
  end if;
  if jsonb_array_length(p_items) = 0 then
    raise exception 'La venta debe incluir al menos un producto';
  end if;
  if p_discount is null or p_discount < 0 then
    raise exception 'El descuento no puede ser negativo';
  end if;

  v_club_id := public.current_club_id();
  if v_club_id is null then
    raise exception 'Usuario sin club asignado';
  end if;
  if not exists (
    select 1 from public.clubs
    where id = v_club_id and status = 'activo'
  ) then
    raise exception 'El club está suspendido';
  end if;

  insert into public.sales(club_id, sold_by, discount, payment_method, notes)
  values (v_club_id, auth.uid(), p_discount, p_payment_method, p_notes)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::numeric;
    if v_quantity <= 0 then
      raise exception 'La cantidad debe ser mayor que cero';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and club_id = v_club_id
      and active
    for update;

    if v_product.id is null then
      raise exception 'Producto no encontrado';
    end if;
    if v_product.stock < v_quantity then
      raise exception 'Stock insuficiente para %', v_product.name;
    end if;

    insert into public.sale_items(club_id, sale_id, product_id, quantity, unit_price)
    values (v_club_id, v_sale_id, v_product.id, v_quantity, v_product.price);

    update public.products
    set stock = stock - v_quantity,
        updated_at = now()
    where id = v_product.id;

    insert into public.stock_movements(
      club_id, product_id, movement_type, quantity, reference, created_by
    ) values (
      v_club_id, v_product.id, 'venta', -v_quantity, v_sale_id::text, auth.uid()
    );

    v_subtotal := v_subtotal + v_product.price * v_quantity;
  end loop;

  v_total := greatest(v_subtotal - p_discount, 0);
  update public.sales
  set subtotal = v_subtotal, total = v_total
  where id = v_sale_id;

  insert into public.activity_logs(club_id, user_id, action, entity_type, entity_id)
  values (v_club_id, auth.uid(), 'registrar_venta', 'venta', v_sale_id::text);

  return v_sale_id;
end;
$$;

revoke all on function public.register_sale(jsonb, numeric, text, text)
from public, anon;
grant execute on function public.register_sale(jsonb, numeric, text, text)
to authenticated;
