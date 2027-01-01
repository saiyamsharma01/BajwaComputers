-- Manual SQL verification script for 0004_create_order_rpc.sql
-- Run inside a transaction on a STAGING database only, then ROLLBACK.

begin;

-- 1. Seed a test product with stock_qty = 2
insert into public.products (id, slug, name, price, stock_qty, is_active)
values ('00000000-0000-0000-0000-0000000000aa', 'test-atomic-item', 'Test Atomic Book', 150.00, 2, true);

-- 2. Success case: order qty 2 -> stock drops to 0, total = 300.00
do $$
declare
  v_res jsonb;
  v_stock integer;
begin
  v_res := public.create_order(
    'BC-TEST-001', 'Test Buyer', 'test@example.com', '9876543210',
    'Test Address 123, Batala', 'note',
    '[{"product_id":"00000000-0000-0000-0000-0000000000aa","quantity":2}]'::jsonb
  );
  assert (v_res ->> 'total_amount')::numeric = 300.00, 'Expected total 300.00';
  select stock_qty into v_stock from public.products where id = '00000000-0000-0000-0000-0000000000aa';
  assert v_stock = 0, 'Expected stock to decrement to 0';
end $$;

-- 3. Insufficient stock case: must raise OUT_OF_STOCK and leave zero orphan orders
do $$
begin
  perform public.create_order(
    'BC-TEST-002', 'Test Buyer', 'test@example.com', '9876543210',
    'Test Address 123, Batala', '',
    '[{"product_id":"00000000-0000-0000-0000-0000000000aa","quantity":1}]'::jsonb
  );
  raise exception 'FAIL: expected OUT_OF_STOCK';
exception when sqlstate 'P0001' then
  assert sqlerrm like 'OUT_OF_STOCK%', 'Expected OUT_OF_STOCK, got: ' || sqlerrm;
end $$;

do $$
declare
  v_cnt integer;
begin
  select count(*) into v_cnt from public.orders where order_number = 'BC-TEST-002';
  assert v_cnt = 0, 'Expected rollback with zero orphan orders';
end $$;

rollback;
