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
  v_subtotal numeric(12,2) := 0;
  v_total numeric(12,2);
begin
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
    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid and club_id = v_club_id and active;

    if v_product.id is null then
      raise exception 'Producto no encontrado';
    end if;
    if v_product.stock < (v_item->>'quantity')::integer then
      raise exception 'Stock insuficiente para %', v_product.name;
    end if;

    insert into public.sale_items(club_id, sale_id, product_id, quantity, unit_price)
    values (
      v_club_id,
      v_sale_id,
      v_product.id,
      (v_item->>'quantity')::integer,
      v_product.price
    );

    update public.products
    set stock = stock - (v_item->>'quantity')::integer,
        updated_at = now()
    where id = v_product.id;

    insert into public.stock_movements(
      club_id, product_id, movement_type, quantity, reference, created_by
    ) values (
      v_club_id, v_product.id, 'venta',
      -(v_item->>'quantity')::integer,
      v_sale_id::text, auth.uid()
    );

    v_subtotal := v_subtotal + v_product.price * (v_item->>'quantity')::integer;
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
