create table public.daily_notes (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  note_date date not null,
  content text not null default '' check (length(content) <= 3000),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique (club_id, note_date)
);

create table public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  task_date date not null,
  title text not null check (length(trim(title)) between 1 and 160),
  completed boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index daily_tasks_club_date_idx
  on public.daily_tasks (club_id, task_date, created_at);

create unique index time_entries_one_open_shift_per_employee
  on public.time_entries (employee_id)
  where clock_out is null;

create index purchases_club_received_at_idx
  on public.purchases (club_id, received_at)
  where status = 'recibido';

create table public.inventory_batches (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  batch_code text not null check (length(trim(batch_code)) between 1 and 80),
  initial_quantity numeric(12,3) not null check (initial_quantity > 0),
  remaining_quantity numeric(12,3) not null check (
    remaining_quantity >= 0 and remaining_quantity <= initial_quantity
  ),
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  received_at timestamptz not null default now(),
  expires_on date,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create unique index inventory_batches_product_code_unique
  on public.inventory_batches (club_id, product_id, lower(batch_code));

create index inventory_batches_product_received_idx
  on public.inventory_batches (club_id, product_id, received_at, id);

alter table public.inventory_batches enable row level security;
revoke all on public.inventory_batches from anon, authenticated;
grant select on public.inventory_batches to authenticated;

create policy "club users read own inventory batches"
on public.inventory_batches for select
using (
  club_id = (select public.current_club_id())
  or (select public.is_superadmin())
);

insert into public.inventory_batches (
  club_id, product_id, batch_code, initial_quantity, remaining_quantity,
  unit_cost, notes
)
select
  p.club_id, p.id, 'EXISTING-' || left(p.id::text, 8), p.stock, p.stock,
  p.cost_price, 'Initial balance when batch tracking was enabled'
from public.products p
where p.stock > 0;

create or replace function public.create_opening_inventory_batch()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.stock > 0 then
    insert into public.inventory_batches (
      club_id, product_id, batch_code, initial_quantity, remaining_quantity,
      unit_cost, notes, created_by
    ) values (
      new.club_id, new.id, 'OPENING-' || left(new.id::text, 8), new.stock,
      new.stock, new.cost_price, 'Initial product stock', auth.uid()
    );
  end if;
  return new;
end;
$$;

create trigger products_create_opening_batch
after insert on public.products
for each row execute function public.create_opening_inventory_batch();

revoke all on function public.create_opening_inventory_batch()
  from public, anon, authenticated;

create or replace function public.consume_inventory_batches(
  p_club_id uuid,
  p_product_id uuid,
  p_quantity numeric
) returns numeric
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_remaining numeric(12,3) := p_quantity;
  v_batch record;
  v_quantity numeric(12,3);
  v_total_cost numeric := 0;
begin
  for v_batch in
    select id, remaining_quantity, unit_cost
    from public.inventory_batches
    where club_id = p_club_id
      and product_id = p_product_id
      and remaining_quantity > 0
    order by received_at, id
    for update
  loop
    v_quantity := least(v_remaining, v_batch.remaining_quantity);
    update public.inventory_batches
    set remaining_quantity = remaining_quantity - v_quantity
    where id = v_batch.id;
    v_total_cost := v_total_cost + v_quantity * v_batch.unit_cost;
    v_remaining := v_remaining - v_quantity;
    exit when v_remaining = 0;
  end loop;

  if v_remaining > 0 then
    raise exception 'Not enough batch quantity to complete the stock operation';
  end if;
  return v_total_cost;
end;
$$;

revoke all on function public.consume_inventory_batches(uuid, uuid, numeric)
  from public, anon, authenticated;

alter table public.daily_notes enable row level security;
alter table public.daily_tasks enable row level security;

create policy "club users manage own daily notes"
on public.daily_notes for all
using (club_id = (select public.current_club_id()))
with check (club_id = (select public.current_club_id()));

create policy "club users manage own daily tasks"
on public.daily_tasks for all
using (club_id = (select public.current_club_id()))
with check (club_id = (select public.current_club_id()));

create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_new_stock numeric,
  p_notes text default null
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid;
  v_old_stock numeric(12,3);
  v_delta numeric(12,3);
  v_unit_cost numeric(14,4);
begin
  v_club_id := public.current_club_id();
  if v_club_id is null or not public.is_club_admin() then
    raise exception 'Solo Manager puede ajustar el inventario';
  end if;
  if p_new_stock is null or p_new_stock < 0
     or p_new_stock > 999999999.999
     or p_new_stock <> round(p_new_stock, 3) then
    raise exception 'El stock debe ser igual o mayor que cero';
  end if;

  select stock, cost_price into v_old_stock, v_unit_cost
  from public.products
  where id = p_product_id
    and club_id = v_club_id
    and active
  for update;
  if not found then
    raise exception 'Producto no encontrado';
  end if;

  v_delta := p_new_stock - v_old_stock;
  if v_delta = 0 then
    raise exception 'El stock no ha cambiado';
  end if;

  if v_delta < 0 then
    perform public.consume_inventory_batches(v_club_id, p_product_id, -v_delta);
  else
    insert into public.inventory_batches (
      club_id, product_id, batch_code, initial_quantity, remaining_quantity,
      unit_cost, notes, created_by
    ) values (
      v_club_id, p_product_id,
      'ADJ-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-' || left(gen_random_uuid()::text, 8),
      v_delta, v_delta, v_unit_cost, 'Manual stock increase', auth.uid()
    );
  end if;

  update public.products
  set stock = p_new_stock, updated_at = now()
  where id = p_product_id and club_id = v_club_id;

  insert into public.stock_movements (
    club_id, product_id, movement_type, quantity, reference, notes, created_by
  ) values (
    v_club_id, p_product_id, 'ajuste', v_delta, 'ajuste_manual',
    nullif(trim(p_notes), ''), auth.uid()
  );

  insert into public.activity_logs (
    club_id, user_id, action, entity_type, entity_id
  ) values (
    v_club_id, auth.uid(), 'ajustar_stock', 'producto', p_product_id::text
  );
end;
$$;

revoke all on function public.adjust_product_stock(uuid, numeric, text)
  from public, anon;
grant execute on function public.adjust_product_stock(uuid, numeric, text)
  to authenticated;

create or replace function public.register_purchase(
  p_product_id uuid,
  p_quantity numeric,
  p_unit_cost numeric,
  p_supplier_id uuid default null,
  p_notes text default null,
  p_batch_code text default null,
  p_expires_on date default null
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid;
  v_purchase_id uuid;
  v_locked_product_id uuid;
  v_subtotal numeric(14,4);
  v_batch_code text;
begin
  v_club_id := public.current_club_id();
  if v_club_id is null or not public.is_club_admin() then
    raise exception 'Solo Manager puede registrar compras';
  end if;
  if p_quantity is null or p_quantity <= 0
     or p_quantity > 999999999.999
     or p_quantity <> round(p_quantity, 3)
     or p_unit_cost is null or p_unit_cost < 0
     or p_unit_cost > 9999999999.9999
     or p_unit_cost <> round(p_unit_cost, 4) then
    raise exception 'La cantidad y el coste no son válidos';
  end if;
  select id into v_locked_product_id
  from public.products
  where id = p_product_id and club_id = v_club_id and active
  for update;
  if not found then
    raise exception 'Producto no encontrado';
  end if;
  if p_supplier_id is not null and not exists (
    select 1 from public.suppliers
    where id = p_supplier_id and club_id = v_club_id
  ) then
    raise exception 'Proveedor no encontrado';
  end if;
  if p_batch_code is not null and length(trim(p_batch_code)) > 80 then
    raise exception 'El código de lote no es válido';
  end if;
  if length(trim(coalesce(p_notes, ''))) > 500 then
    raise exception 'La nota de la compra no es válida';
  end if;
  v_batch_code := coalesce(
    nullif(trim(p_batch_code), ''),
    'PUR-' || left(gen_random_uuid()::text, 12)
  );

  v_subtotal := p_quantity * p_unit_cost;
  if v_subtotal > 9999999999.9999 then
    raise exception 'El total de la compra supera el máximo permitido';
  end if;
  insert into public.purchases (
    club_id, supplier_id, status, notes, subtotal, created_by, received_at
  ) values (
    v_club_id, p_supplier_id, 'recibido', nullif(trim(p_notes), ''),
    v_subtotal, auth.uid(), now()
  ) returning id into v_purchase_id;

  insert into public.purchase_items (
    club_id, purchase_id, product_id, quantity, unit_cost
  ) values (
    v_club_id, v_purchase_id, p_product_id, p_quantity, p_unit_cost
  );

  insert into public.inventory_batches (
    club_id, product_id, batch_code, initial_quantity, remaining_quantity,
    unit_cost, received_at, expires_on, notes, created_by
  ) values (
    v_club_id, p_product_id, v_batch_code, p_quantity, p_quantity,
    p_unit_cost, now(), p_expires_on, nullif(trim(p_notes), ''), auth.uid()
  );

  update public.products
  set stock = stock + p_quantity, cost_price = p_unit_cost, updated_at = now()
  where id = p_product_id and club_id = v_club_id;

  insert into public.stock_movements (
    club_id, product_id, movement_type, quantity, unit_cost,
    reference, notes, created_by
  ) values (
    v_club_id, p_product_id, 'compra', p_quantity, p_unit_cost,
    v_purchase_id::text, nullif(trim(p_notes), ''), auth.uid()
  );

  insert into public.activity_logs (
    club_id, user_id, action, entity_type, entity_id
  ) values (
    v_club_id, auth.uid(), 'registrar_compra', 'compra', v_purchase_id::text
  );

  return v_purchase_id;
end;
$$;

revoke all on function public.register_purchase(uuid, numeric, numeric, uuid, text, text, date)
  from public, anon;
grant execute on function public.register_purchase(uuid, numeric, numeric, uuid, text, text, date)
  to authenticated;

create or replace function public.register_sale(
  p_items jsonb,
  p_discount numeric default 0,
  p_payment_method text default 'efectivo',
  p_notes text default null
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid;
  v_sale_id uuid;
  v_item jsonb;
  v_product record;
  v_raw_quantity numeric;
  v_quantity numeric(12,3);
  v_subtotal numeric(14,4) := 0;
  v_total numeric(14,4);
begin
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'La venta debe incluir al menos un producto';
  end if;
  if jsonb_array_length(p_items) = 0 then
    raise exception 'La venta debe incluir al menos un producto';
  end if;
  if p_discount is null or p_discount < 0
     or p_discount > 9999999999.9999
     or p_discount <> round(p_discount, 4) then
    raise exception 'El descuento no puede ser negativo';
  end if;

  v_club_id := public.current_club_id();
  if v_club_id is null or not exists (
    select 1 from public.clubs where id = v_club_id and status = 'activo'
  ) then
    raise exception 'Usuario sin club activo';
  end if;

  insert into public.sales(club_id, sold_by, discount, payment_method, notes)
  values (v_club_id, auth.uid(), p_discount, p_payment_method, p_notes)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_raw_quantity := (v_item->>'quantity')::numeric;
    if v_raw_quantity is null or v_raw_quantity <= 0
       or v_raw_quantity > 999999999.999
       or v_raw_quantity <> round(v_raw_quantity, 3) then
      raise exception 'La cantidad debe ser mayor que cero';
    end if;
    v_quantity := v_raw_quantity;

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

    perform public.consume_inventory_batches(v_club_id, v_product.id, v_quantity);

    insert into public.sale_items(club_id, sale_id, product_id, quantity, unit_price)
    values (v_club_id, v_sale_id, v_product.id, v_quantity, v_product.price);

    update public.products
    set stock = stock - v_quantity, updated_at = now()
    where id = v_product.id;

    insert into public.stock_movements (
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

  insert into public.activity_logs (club_id, user_id, action, entity_type, entity_id)
  values (v_club_id, auth.uid(), 'registrar_venta', 'venta', v_sale_id::text);
  return v_sale_id;
end;
$$;

revoke all on function public.register_sale(jsonb, numeric, text, text)
  from public, anon;
grant execute on function public.register_sale(jsonb, numeric, text, text)
  to authenticated;

create or replace function public.record_stock_out(
  p_product_id uuid,
  p_quantity numeric,
  p_operation text,
  p_notes text
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid;
  v_stock numeric(12,3);
begin
  v_club_id := public.current_club_id();
  if v_club_id is null or not public.is_club_admin() then
    raise exception 'Solo Manager puede registrar salidas de stock';
  end if;
  if p_operation is null or p_operation not in ('perdida', 'retirada')
     or p_quantity is null or p_quantity <= 0
     or p_quantity > 999999999.999
     or p_quantity <> round(p_quantity, 3)
     or length(trim(coalesce(p_notes, ''))) not between 1 and 500 then
    raise exception 'Los datos de salida no son válidos';
  end if;

  select stock into v_stock
  from public.products
  where id = p_product_id and club_id = v_club_id and active
  for update;
  if not found then
    raise exception 'Producto no encontrado';
  end if;
  if p_quantity > v_stock then
    raise exception 'Stock insuficiente';
  end if;

  perform public.consume_inventory_batches(v_club_id, p_product_id, p_quantity);
  update public.products
  set stock = stock - p_quantity, updated_at = now()
  where id = p_product_id and club_id = v_club_id;

  insert into public.stock_movements (
    club_id, product_id, movement_type, quantity, reference, notes, created_by
  ) values (
    v_club_id, p_product_id, 'salida', -p_quantity, p_operation,
    trim(p_notes), auth.uid()
  );
  insert into public.activity_logs (
    club_id, user_id, action, entity_type, entity_id
  ) values (
    v_club_id, auth.uid(), p_operation, 'producto', p_product_id::text
  );
end;
$$;

revoke all on function public.record_stock_out(uuid, numeric, text, text)
  from public, anon;
grant execute on function public.record_stock_out(uuid, numeric, text, text)
  to authenticated;

create or replace function public.convert_product_stock(
  p_source_product_id uuid,
  p_target_product_id uuid,
  p_source_quantity numeric,
  p_target_quantity numeric,
  p_notes text default null
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid;
  v_conversion_id uuid := gen_random_uuid();
  v_source_stock numeric(12,3);
  v_source_cost numeric;
  v_target_unit_cost numeric(14,4);
begin
  v_club_id := public.current_club_id();
  if v_club_id is null or not public.is_club_admin() then
    raise exception 'Solo Manager puede convertir productos';
  end if;
  if p_source_product_id = p_target_product_id
     or p_source_quantity is null or p_source_quantity <= 0
     or p_source_quantity > 999999999.999
     or p_source_quantity <> round(p_source_quantity, 3)
     or p_target_quantity is null or p_target_quantity <= 0
     or p_target_quantity > 999999999.999
     or p_target_quantity <> round(p_target_quantity, 3)
     or length(trim(coalesce(p_notes, ''))) > 500 then
    raise exception 'Los datos de conversión no son válidos';
  end if;

  perform id
  from public.products
  where club_id = v_club_id
    and id in (p_source_product_id, p_target_product_id)
  order by id
  for update;

  select stock into v_source_stock
  from public.products
  where id = p_source_product_id and club_id = v_club_id and active;
  if not found then
    raise exception 'Producto de origen no encontrado';
  end if;
  if not exists (
    select 1 from public.products
    where id = p_target_product_id and club_id = v_club_id and active
  ) then
    raise exception 'Producto resultante no encontrado';
  end if;
  if p_source_quantity > v_source_stock then
    raise exception 'Stock insuficiente';
  end if;

  v_source_cost := public.consume_inventory_batches(
    v_club_id, p_source_product_id, p_source_quantity
  );
  if v_source_cost / p_target_quantity > 9999999999.9999 then
    raise exception 'El coste unitario resultante supera el máximo permitido';
  end if;
  v_target_unit_cost := v_source_cost / p_target_quantity;
  update public.products
  set stock = stock - p_source_quantity, updated_at = now()
  where id = p_source_product_id and club_id = v_club_id;
  update public.products
  set stock = stock + p_target_quantity,
      cost_price = v_target_unit_cost,
      updated_at = now()
  where id = p_target_product_id and club_id = v_club_id;

  insert into public.inventory_batches (
    club_id, product_id, batch_code, initial_quantity, remaining_quantity,
    unit_cost, notes, created_by
  ) values (
    v_club_id, p_target_product_id, 'CONV-' || left(v_conversion_id::text, 12),
    p_target_quantity, p_target_quantity, v_target_unit_cost,
    nullif(trim(p_notes), ''), auth.uid()
  );
  insert into public.stock_movements (
    club_id, product_id, movement_type, quantity, reference, notes, created_by
  ) values
    (v_club_id, p_source_product_id, 'salida', -p_source_quantity,
      'conversion:' || v_conversion_id::text, nullif(trim(p_notes), ''), auth.uid()),
    (v_club_id, p_target_product_id, 'entrada', p_target_quantity,
      'conversion:' || v_conversion_id::text, nullif(trim(p_notes), ''), auth.uid());
  insert into public.activity_logs (
    club_id, user_id, action, entity_type, entity_id
  ) values (
    v_club_id, auth.uid(), 'convertir_producto', 'conversion', v_conversion_id::text
  );
  return v_conversion_id;
end;
$$;

revoke all on function public.convert_product_stock(uuid, uuid, numeric, numeric, text)
  from public, anon;
grant execute on function public.convert_product_stock(uuid, uuid, numeric, numeric, text)
  to authenticated;

create or replace function public.get_financial_summary(
  p_start date,
  p_end_exclusive date
) returns table (
  sales_total numeric,
  purchases_total numeric,
  expenses_total numeric
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    coalesce((
      select sum(s.total)
      from public.sales s
      where s.club_id = public.current_club_id()
        and s.status = 'completed'
        and s.created_at >= (p_start::timestamp at time zone 'UTC')
        and s.created_at < (p_end_exclusive::timestamp at time zone 'UTC')
    ), 0),
    coalesce((
      select sum(p.subtotal)
      from public.purchases p
      where p.club_id = public.current_club_id()
        and p.status = 'recibido'
        and p.received_at >= (p_start::timestamp at time zone 'UTC')
        and p.received_at < (p_end_exclusive::timestamp at time zone 'UTC')
    ), 0),
    coalesce((
      select sum(e.amount)
      from public.expenses e
      where e.club_id = public.current_club_id()
        and e.expense_date >= p_start
        and e.expense_date < p_end_exclusive
    ), 0);
$$;

revoke all on function public.get_financial_summary(date, date)
  from public, anon;
grant execute on function public.get_financial_summary(date, date)
  to authenticated;
