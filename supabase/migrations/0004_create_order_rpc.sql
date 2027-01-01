-- ============================================================================
-- 0004_create_order_rpc.sql
-- Atomic transactional order creation with stock validation & decrement (D3)
--
-- ROLLBACK:
--   drop function if exists public.create_order(text, text, text, text, text, text, jsonb);
-- ============================================================================

create or replace function public.create_order(
  p_order_number     text,
  p_customer_name    text,
  p_customer_email   text,
  p_customer_phone   text,
  p_shipping_address text,
  p_notes            text,
  p_items            jsonb  -- [{ "product_id": "<uuid>", "quantity": 2 }, ...]
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid;
  v_currency text := 'INR';
  v_total    numeric(12,2) := 0;
  v_item     jsonb;
  v_product  record;
  v_qty      integer;
  v_line     numeric(12,2);
  v_first    boolean := true;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_ORDER' using errcode = 'P0001';
  end if;

  if jsonb_array_length(p_items) > 30 then
    raise exception 'TOO_MANY_LINES' using errcode = 'P0001';
  end if;

  insert into public.orders (
    order_number,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    notes,
    total_amount,
    currency,
    status
  )
  values (
    p_order_number,
    p_customer_name,
    coalesce(p_customer_email, ''),
    p_customer_phone,
    p_shipping_address,
    coalesce(p_notes, ''),
    0,
    v_currency,
    'pending'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 50 then
      raise exception 'INVALID_QUANTITY' using errcode = 'P0001';
    end if;

    select id, name, price, currency, stock_qty, is_active
      into v_product
      from public.products
     where id = (v_item ->> 'product_id')::uuid
       for update;

    if not found or not v_product.is_active then
      raise exception 'PRODUCT_UNAVAILABLE:%', v_item ->> 'product_id' using errcode = 'P0001';
    end if;

    if v_product.stock_qty < v_qty then
      raise exception 'OUT_OF_STOCK:%', v_product.id using errcode = 'P0001';
    end if;

    if v_first then
      v_currency := coalesce(v_product.currency, 'INR');
      v_first := false;
    end if;

    v_line := round((v_product.price * v_qty)::numeric, 2);

    insert into public.order_items (
      order_id,
      product_id,
      product_name_snapshot,
      unit_price_snapshot,
      quantity,
      line_total
    )
    values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price,
      v_qty,
      v_line
    );

    -- Decision D3: decrement stock atomically when order is created
    update public.products
       set stock_qty = stock_qty - v_qty
     where id = v_product.id;

    v_total := v_total + v_line;
  end loop;

  update public.orders
     set total_amount = v_total,
         currency = v_currency
   where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', p_order_number,
    'total_amount', v_total,
    'currency', v_currency
  );
end;
$$;

revoke all on function public.create_order(text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb) to service_role;
