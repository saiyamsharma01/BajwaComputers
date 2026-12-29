-- ============================================================================
-- 0003_fix_rls_and_service_grants.sql
-- 1. Explicitly grants service_role access to public tables/sequences/routines
--    (required on Supabase projects where automatic API access is disabled).
-- 2. Splits public SELECT policies so `anon` never evaluates private.is_admin()
--    (fixes Postgres 42501 "permission denied for function is_admin" on public reads).
-- ============================================================================

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines in schema public to service_role;

-- hero_sliders
drop policy if exists "Public read active hero_sliders" on public.hero_sliders;
create policy "Public read active hero_sliders" on public.hero_sliders
  for select to anon using (is_active = true);
drop policy if exists "Auth read hero_sliders" on public.hero_sliders;
create policy "Auth read hero_sliders" on public.hero_sliders
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- highlights
drop policy if exists "Public read active highlights" on public.highlights;
create policy "Public read active highlights" on public.highlights
  for select to anon using (is_active = true);
drop policy if exists "Auth read highlights" on public.highlights;
create policy "Auth read highlights" on public.highlights
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- faculty
drop policy if exists "Public read active faculty" on public.faculty;
create policy "Public read active faculty" on public.faculty
  for select to anon using (is_active = true);
drop policy if exists "Auth read faculty" on public.faculty;
create policy "Auth read faculty" on public.faculty
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- certificates
drop policy if exists "Public read active certificates" on public.certificates;
create policy "Public read active certificates" on public.certificates
  for select to anon using (is_active = true);
drop policy if exists "Auth read certificates" on public.certificates;
create policy "Auth read certificates" on public.certificates
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- courses
drop policy if exists "Public read active courses" on public.courses;
create policy "Public read active courses" on public.courses
  for select to anon using (is_active = true);
drop policy if exists "Auth read courses" on public.courses;
create policy "Auth read courses" on public.courses
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- gallery_items
drop policy if exists "Public read active gallery_items" on public.gallery_items;
create policy "Public read active gallery_items" on public.gallery_items
  for select to anon using (is_active = true);
drop policy if exists "Auth read gallery_items" on public.gallery_items;
create policy "Auth read gallery_items" on public.gallery_items
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- reviews
drop policy if exists "Public read published reviews" on public.reviews;
create policy "Public read published reviews" on public.reviews
  for select to anon using (is_published = true);
drop policy if exists "Auth read reviews" on public.reviews;
create policy "Auth read reviews" on public.reviews
  for select to authenticated using (is_published = true or (select private.is_admin()));

-- product_categories
drop policy if exists "Public read active product_categories" on public.product_categories;
create policy "Public read active product_categories" on public.product_categories
  for select to anon using (is_active = true);
drop policy if exists "Auth read product_categories" on public.product_categories;
create policy "Auth read product_categories" on public.product_categories
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- products
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products
  for select to anon using (is_active = true);
drop policy if exists "Auth read products" on public.products;
create policy "Auth read products" on public.products
  for select to authenticated using (is_active = true or (select private.is_admin()));

-- blog_posts
drop policy if exists "Public read published blog_posts" on public.blog_posts;
create policy "Public read published blog_posts" on public.blog_posts
  for select to anon using (status = 'published');
drop policy if exists "Auth read blog_posts" on public.blog_posts;
create policy "Auth read blog_posts" on public.blog_posts
  for select to authenticated using (status = 'published' or (select private.is_admin()));
