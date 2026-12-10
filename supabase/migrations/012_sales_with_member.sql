create or replace function public.register_member_sale(
  p_member_id uuid,
  p_items jsonb,
  p_payment_method text
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_club_id uuid := public.current_club_id();
  v_member_name text;
  v_seller_name text;
  v_sale_id uuid;
begin
  if v_club_id is null then
    raise exception 'Usuario sin club activo';
  end if;

  select full_name into v_member_name
  from public.members
  where id = p_member_id and club_id = v_club_id
  for key share;
  if not found then
    raise exception 'Socio no encontrado';
  end if;

  if p_payment_method is null or p_payment_method not in ('efectivo', 'tarjeta', 'otro') then
    raise exception 'Método de pago no válido';
  end if;

  select full_name into v_seller_name
  from public.profiles
  where id = auth.uid() and club_id = v_club_id and active;

  v_sale_id := public.register_sale(p_items, 0, p_payment_method, null);
  update public.sales
  set member_id = p_member_id, customer_name = v_member_name, seller_name = v_seller_name
  where id = v_sale_id and club_id = v_club_id;
  return v_sale_id;
end;
$$;

revoke all on function public.register_member_sale(uuid, jsonb, text) from public, anon;
grant execute on function public.register_member_sale(uuid, jsonb, text) to authenticated;
