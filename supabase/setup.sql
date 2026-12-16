-- Chicrest Organic Kitchen: Supabase setup
-- Run this ONCE in Supabase: SQL Editor > New query > paste everything > Run.
-- Before running, put your dashboard login email on the line marked >>> near the bottom.

-- ---------- Tables ----------
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  active boolean not null default true
);

create table if not exists public.shop_settings (
  id int primary key default 1 check (id = 1),
  delivery_fee numeric(10,2) not null default 0
);
insert into public.shop_settings (id) values (1) on conflict do nothing;
-- Open / closed switch used by the dashboard: auto (follow opening hours), open, closed
alter table public.shop_settings add column if not exists shop_mode text not null default 'auto';
alter table public.shop_settings add column if not exists closed_note text;
alter table public.shop_settings drop constraint if exists shop_mode_ok;
alter table public.shop_settings add constraint shop_mode_ok check (shop_mode in ('auto','open','closed'));

create table if not exists public.admins (
  email text primary key
);

create table if not exists public.orders (
  id bigserial primary key,
  order_no text unique not null,
  type text not null check (type in ('menu','event')),
  status text not null,
  created_at timestamptz not null default now(),
  customer jsonb not null,
  event jsonb,
  items jsonb not null default '[]',
  subtotal numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  receipt_path text,
  receipt_at timestamptz,
  quote_note text,
  admin_note text,
  history jsonb not null default '[]',
  constraint status_ok check (status in ('awaiting_quote','awaiting_payment','receipt_uploaded','paid','preparing','out_for_delivery','delivered','cancelled'))
);

-- Menu prices (keep in step with public/js/menu.js)
insert into public.menu_items (id, name, price) values
  ('jollof-rice', 'Jollof Rice', 20),
  ('fried-rice', 'Fried Rice', 20),
  ('coconut-rice', 'Coconut Rice', 20),
  ('veg-sauce-rice', 'Vegetable Sauce & White Rice', 20),
  ('egusi', 'Egusi Soup', 18),
  ('oha', 'Oha Soup', 20),
  ('bitter-leaf', 'Bitter Leaf Soup', 20),
  ('okro', 'Okro Soup', 20),
  ('afang', 'Afang Soup', 20),
  ('grilled-tilapia', 'Grilled Tilapia', 30),
  ('grilled-catfish', 'Grilled Catfish', 30),
  ('catfish-pepper-soup', 'Catfish Pepper Soup', 20),
  ('assorted-pepper-soup', 'Assorted Meat Pepper Soup', 20),
  ('asun', 'Asun', 18),
  ('pepper-sauce', 'Pepper Sauce', 15),
  ('abacha', 'Abacha', 20),
  ('okpa', 'Okpa', 20),
  ('boli-plantain', 'Boli & Plantain', 20),
  ('moimoi', 'Moimoi', 15),
  ('akara-akamu', 'Akara & Akamu', 15),
  ('beans', 'Beans', 15),
  ('yam-porridge', 'Yam Porridge', 18),
  ('fried-yam', 'Fried Yam & Sauce', 15),
  ('coke', 'Coke', 4),
  ('fanta', 'Fanta', 4),
  ('water', 'Water', 2)
on conflict (id) do update set name = excluded.name, price = excluded.price, active = true;

-- ---------- Helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.clean(t text, n int default 300) returns text
language sql immutable as $$ select left(btrim(regexp_replace(coalesce(t, ''), '[<>]', '', 'g')), n) $$;

create or replace function public.new_order_no(prefix text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare v_no text;
begin
  loop
    v_no := prefix || '-' || (100000 + floor(random() * 900000))::int;
    exit when not exists (select 1 from orders where order_no = v_no);
  end loop;
  return v_no;
end $$;

-- What a customer may see about an order (first name only)
create or replace function public.order_public(o public.orders) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'orderNo', o.order_no, 'type', o.type, 'status', o.status, 'createdAt', o.created_at,
    'items', o.items, 'subtotal', o.subtotal, 'deliveryFee', o.delivery_fee, 'total', o.total,
    'name', split_part(o.customer ->> 'name', ' ', 1), 'receipt', o.receipt_path is not null,
    'event', case when o.event is null then null else jsonb_build_object('type', o.event ->> 'type', 'date', o.event ->> 'date', 'guests', o.event ->> 'guests') end)
$$;

-- Keep a status history automatically
create or replace function public.orders_history() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.history := jsonb_build_array(jsonb_build_object('at', now(), 'status', new.status));
  elsif new.status is distinct from old.status then
    new.history := old.history || jsonb_build_object('at', now(), 'status', new.status);
  end if;
  return new;
end $$;
drop trigger if exists orders_history on public.orders;
create trigger orders_history before insert or update on public.orders for each row execute function public.orders_history();

-- ---------- Customer actions (anyone can call these) ----------
create or replace function public.create_order(p_items jsonb, p_customer jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  lines jsonb := '[]'; sub numeric := 0; fee numeric; it jsonb; m menu_items; q int; o orders;
begin
  if clean(p_customer->>'name') = '' or clean(p_customer->>'phone') = '' or clean(p_customer->>'address') = '' or clean(p_customer->>'postcode') = '' then
    raise exception 'Please fill in your name, phone, address and postcode.';
  end if;
  for it in select * from jsonb_array_elements(coalesce(p_items, '[]')) loop
    select * into m from menu_items where id = it->>'id' and active;
    if found then
      q := greatest(1, least(99, coalesce((it->>'qty')::int, 1)));
      lines := lines || jsonb_build_object('id', m.id, 'name', m.name, 'price', m.price, 'qty', q, 'line', m.price * q);
      sub := sub + m.price * q;
    end if;
  end loop;
  if jsonb_array_length(lines) = 0 then raise exception 'Your basket is empty.'; end if;
  if exists (select 1 from shop_settings where id = 1 and shop_mode = 'closed') then
    raise exception 'We are closed right now. Please check back soon.';
  end if;
  select delivery_fee into fee from shop_settings where id = 1;
  insert into orders (order_no, type, status, customer, items, subtotal, delivery_fee, total)
  values (new_order_no('CRK'), 'menu', 'awaiting_payment',
    jsonb_build_object('name', clean(p_customer->>'name', 80), 'phone', clean(p_customer->>'phone', 30), 'email', clean(p_customer->>'email', 120),
      'address', clean(p_customer->>'address'), 'postcode', upper(clean(p_customer->>'postcode', 12)), 'when', clean(p_customer->>'when', 60), 'notes', clean(p_customer->>'notes', 500)),
    lines, sub, coalesce(fee, 0), sub + coalesce(fee, 0))
  returning * into o;
  return order_public(o);
end $$;

create or replace function public.create_event_order(p_event jsonb, p_customer jsonb, p_dishes text[]) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o orders; names jsonb;
begin
  if clean(p_customer->>'name') = '' or clean(p_customer->>'phone') = '' or clean(p_event->>'type') = '' or clean(p_event->>'date') = '' or clean(p_event->>'guests') = '' then
    raise exception 'Please fill in your name, phone, event type, date and number of guests.';
  end if;
  select coalesce(jsonb_agg(name), '[]') into names from menu_items where id = any(coalesce(p_dishes, '{}'));
  insert into orders (order_no, type, status, customer, event)
  values (new_order_no('CRE'), 'event', 'awaiting_quote',
    jsonb_build_object('name', clean(p_customer->>'name', 80), 'phone', clean(p_customer->>'phone', 30), 'email', clean(p_customer->>'email', 120),
      'address', clean(p_customer->>'address'), 'postcode', upper(clean(p_customer->>'postcode', 12)), 'when', '', 'notes', clean(p_customer->>'notes', 1000)),
    jsonb_build_object('type', clean(p_event->>'type', 60), 'date', clean(p_event->>'date', 30), 'time', clean(p_event->>'time', 30), 'guests', clean(p_event->>'guests', 10),
      'service', clean(p_event->>'service', 60), 'budget', clean(p_event->>'budget', 30), 'dishes', names))
  returning * into o;
  return order_public(o);
end $$;

create or replace function public.get_order(p_order_no text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where order_no = upper(btrim(p_order_no));
  if not found then raise exception 'We could not find that order number.'; end if;
  return order_public(o);
end $$;

create or replace function public.attach_receipt(p_order_no text, p_path text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where order_no = upper(btrim(p_order_no)) for update;
  if not found then raise exception 'Order not found.'; end if;
  if o.status = 'awaiting_quote' then raise exception 'This order has not been priced yet. We will send you a quote.'; end if;
  if p_path !~ ('^' || o.order_no || '/[0-9]+\.(jpg|jpeg|png|webp|heic|pdf)$') then raise exception 'Invalid receipt.'; end if;
  update orders set receipt_path = p_path, receipt_at = now(),
    status = case when status in ('awaiting_payment','receipt_uploaded') then 'receipt_uploaded' else status end
  where id = o.id returning * into o;
  return order_public(o);
end $$;

-- ---------- Access rules ----------
alter table public.orders enable row level security;
alter table public.menu_items enable row level security;
alter table public.shop_settings enable row level security;
alter table public.admins enable row level security;

drop policy if exists "admins read orders" on public.orders;
drop policy if exists "admins update orders" on public.orders;
drop policy if exists "admins delete orders" on public.orders;
create policy "admins read orders" on public.orders for select to authenticated using (is_admin());
create policy "admins update orders" on public.orders for update to authenticated using (is_admin()) with check (is_admin());
create policy "admins delete orders" on public.orders for delete to authenticated using (is_admin());

drop policy if exists "anyone reads menu" on public.menu_items;
create policy "anyone reads menu" on public.menu_items for select using (true);
drop policy if exists "anyone reads settings" on public.shop_settings;
create policy "anyone reads settings" on public.shop_settings for select using (true);
drop policy if exists "admins update settings" on public.shop_settings;
create policy "admins update settings" on public.shop_settings for update to authenticated using (is_admin()) with check (is_admin());

revoke all on public.orders from anon;
-- Newer projects do not grant table access by default, so grant it explicitly (RLS still applies).
grant usage on schema public to anon, authenticated;
grant select on public.menu_items, public.shop_settings to anon, authenticated;
grant update on public.shop_settings to authenticated;
grant select, update, delete on public.orders to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.create_order(jsonb, jsonb), public.create_event_order(jsonb, jsonb, text[]),
  public.get_order(text), public.attach_receipt(text, text) to anon, authenticated;

-- ---------- Receipt storage (private) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "customers upload receipts" on storage.objects;
drop policy if exists "admins read receipts" on storage.objects;
create policy "customers upload receipts" on storage.objects for insert to anon, authenticated with check (bucket_id = 'receipts');
create policy "admins read receipts" on storage.objects for select to authenticated using (bucket_id = 'receipts' and public.is_admin());

-- ---------- Dashboard login ----------
-- >>> Replace the email below with the email you will log in with, then run.
insert into public.admins (email) values ('YOUR-EMAIL@example.com') on conflict do nothing;
