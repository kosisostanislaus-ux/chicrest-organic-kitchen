-- Run once in Supabase SQL Editor (safe to run again).
grant usage on schema public to anon, authenticated;
grant select on public.menu_items, public.shop_settings to anon, authenticated;
grant update on public.shop_settings to authenticated;
grant select, update, delete on public.orders to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
