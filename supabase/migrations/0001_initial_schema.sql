-- ============================================================================
-- Bajwa Computers — Complete Hardened PostgreSQL Schema & RLS Migration
-- Target: Supabase (PostgreSQL 15+)
-- ============================================================================

create extension if not exists pgcrypto;

-- Dedicated unexposed schema for privileged SECURITY DEFINER helpers.
-- Never expose `private` in Supabase Data API settings.
create schema if not exists private;
revoke all on schema private from PUBLIC;
grant usage on schema private to authenticated, service_role;

-- Generic updated_at trigger helper
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================================
-- 1. Site Settings & Admin Security
-- ============================================================================

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key boolean not null default true unique check (singleton_key = true),
  brand_name text not null,
  tagline text not null default '',
  domain_url text not null default '',
  logo_url text,
  logo_dark_url text,
  favicon_url text,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address text not null default '',
  working_hours text not null default '',
  map_embed_url text not null default '',
  map_link_url text not null default '',
  socials jsonb not null default '{}'::jsonb,
  theme_colors jsonb not null default '{"primary":"#0f2a47","primary_hover":"#173c63","accent":"#d97706","accent_hover":"#b45309","surface":"#f8fafc","ink":"#0f172a"}'::jsonb,
  home_content jsonb not null default '{}'::jsonb,
  about_content jsonb not null default '{}'::jsonb,
  footer_content jsonb not null default '{}'::jsonb,
  seo_defaults jsonb not null default '{"title_template":"%s | Bajwa Computers","default_description":""}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function private.set_updated_at();

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('super_admin', 'editor')) default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Privileged admin check living in private schema (never exposed via PostgREST)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and is_active = true
  );
$$;

revoke execute on function private.is_admin() from PUBLIC, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- Super admin check for managing admin_users
create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and is_active = true
      and role = 'super_admin'
  );
$$;

revoke execute on function private.is_super_admin() from PUBLIC, anon;
grant execute on function private.is_super_admin() to authenticated, service_role;

create table public.rate_limits (
  bucket_key text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 1,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. Public Content & Institute Tables
-- ============================================================================

create table public.hero_sliders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  badge_text text not null default '',
  image_url text not null,
  mobile_image_url text,
  primary_cta_label text,
  primary_cta_href text,
  secondary_cta_label text,
  secondary_cta_href text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_hero_sliders_updated_at
  before update on public.hero_sliders
  for each row execute function private.set_updated_at();

create table public.highlights (
  id uuid primary key default gen_random_uuid(),
  section_type text not null check (section_type in ('why_choose_us', 'project', 'stat', 'mission_pillar')),
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  icon_name text,
  image_url text,
  link_url text,
  meta jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_highlights_updated_at
  before update on public.highlights
  for each row execute function private.set_updated_at();

create table public.faculty (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text not null,
  qualifications text not null default '',
  experience_years integer check (experience_years is null or experience_years >= 0),
  bio text not null default '',
  photo_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_faculty_updated_at
  before update on public.faculty
  for each row execute function private.set_updated_at();

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  certificate_code text not null default '',
  description text not null default '',
  image_url text,
  issued_date date,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_certificates_updated_at
  before update on public.certificates
  for each row execute function private.set_updated_at();

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'General',
  short_description text not null default '',
  full_description text not null default '',
  duration text not null default '',
  fee_amount numeric(10,2) check (fee_amount is null or fee_amount >= 0),
  fee_currency text not null default 'INR',
  fee_note text not null default '',
  syllabus jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  thumbnail_url text,
  seo_title text,
  seo_description text,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_courses_updated_at
  before update on public.courses
  for each row execute function private.set_updated_at();

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  album text not null default 'Campus',
  caption text not null default '',
  image_url text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  course_label text not null default '',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  photo_url text,
  is_verified boolean not null default true,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 3. Shop & Orders
-- ============================================================================

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories(id) on delete set null,
  slug text not null unique,
  name text not null,
  sku text unique,
  short_description text not null default '',
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  currency text not null default 'INR',
  stock_qty integer not null default 0 check (stock_qty >= 0),
  image_urls jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null,
  shipping_address text not null,
  notes text not null default '',
  total_amount numeric(12,2) not null check (total_amount >= 0),
  currency text not null default 'INR',
  status text not null check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')) default 'pending',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_price_snapshot numeric(10,2) not null check (unit_price_snapshot >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

-- ============================================================================
-- 4. Private Students, Results & Employees
-- ============================================================================

create table public.students (
  id uuid primary key default gen_random_uuid(),
  roll_number text not null unique,
  full_name text not null,
  father_name text not null default '',
  date_of_birth date not null,
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  photo_path text,
  course_id uuid references public.courses(id) on delete set null,
  batch_name text not null default '',
  enrollment_date date,
  status text not null check (status in ('active', 'completed', 'dropped')) default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_students_updated_at
  before update on public.students
  for each row execute function private.set_updated_at();

create table public.results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  exam_name text not null,
  exam_session text not null default '',
  marks jsonb not null default '[]'::jsonb,
  total_marks numeric(8,2) not null default 0,
  obtained_marks numeric(8,2) not null default 0,
  percentage numeric(5,2) not null default 0,
  grade text not null default '',
  result_status text not null check (result_status in ('pass', 'fail', 'reappear', 'pending')) default 'pending',
  certificate_number text,
  issue_date date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, exam_name, exam_session)
);

create trigger trg_results_updated_at
  before update on public.results
  for each row execute function private.set_updated_at();

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null unique,
  full_name text not null,
  photo_path text,
  role_title text not null,
  department text not null default '',
  email text not null default '',
  phone text not null default '',
  joining_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_employees_updated_at
  before update on public.employees
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 5. Blog & Enquiries
-- ============================================================================

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.blog_categories(id) on delete set null,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_markdown text not null default '',
  cover_image_url text,
  author_name text not null default '',
  tags text[] not null default '{}',
  seo_title text,
  seo_description text,
  status text not null check (status in ('draft', 'published')) default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function private.set_updated_at();

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('contact', 'course', 'general')) default 'contact',
  course_id uuid references public.courses(id) on delete set null,
  name text not null,
  email text not null default '',
  phone text not null,
  subject text not null default '',
  message text not null,
  status text not null check (status in ('new', 'contacted', 'resolved', 'spam')) default 'new',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 6. Performance Indexes
-- ============================================================================

create index idx_hero_sliders_active_order on public.hero_sliders (is_active, sort_order);
create index idx_highlights_type_active_order on public.highlights (section_type, is_active, sort_order);
create index idx_faculty_active_order on public.faculty (is_active, sort_order);
create index idx_certificates_active_order on public.certificates (is_active, sort_order);
create index idx_courses_active_order on public.courses (is_active, sort_order);
create index idx_courses_featured on public.courses (is_featured, is_active);
create index idx_gallery_active_order on public.gallery_items (is_active, sort_order);
create index idx_reviews_published on public.reviews (is_published, created_at desc);
create index idx_products_category on public.products (category_id, is_active);
create index idx_products_search on public.products using gin (to_tsvector('english', coalesce(name,'') || ' ' || coalesce(short_description,'')));
create index idx_orders_created on public.orders (created_at desc);
create index idx_order_items_order on public.order_items (order_id);
create index idx_students_roll_lower on public.students (lower(roll_number));
create index idx_results_student on public.results (student_id, is_published);
create index idx_employees_empid_lower on public.employees (lower(employee_id));
create index idx_blog_posts_status_pub on public.blog_posts (status, published_at desc);
create index idx_blog_posts_category on public.blog_posts (category_id);
create index idx_blog_posts_search on public.blog_posts using gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(excerpt,'')));
create index idx_enquiries_status_created on public.enquiries (status, created_at desc);
create index idx_audit_logs_created on public.audit_logs (created_at desc);

-- ============================================================================
-- 7. Restricted Server-Side Lookup & Rate-Limit Functions (private schema)
-- ============================================================================

create or replace function private.check_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_row public.rate_limits%rowtype;
begin
  select * into v_row
  from public.rate_limits
  where bucket_key = p_bucket_key
  for update;

  if not found then
    insert into public.rate_limits (bucket_key, window_start, request_count, updated_at)
    values (p_bucket_key, v_now, 1, v_now);
    return true;
  end if;

  if v_now - v_row.window_start >= make_interval(secs => p_window_seconds) then
    update public.rate_limits
    set window_start = v_now, request_count = 1, updated_at = v_now
    where bucket_key = p_bucket_key;
    return true;
  end if;

  if v_row.request_count >= p_limit then
    update public.rate_limits
    set updated_at = v_now
    where bucket_key = p_bucket_key;
    return false;
  end if;

  update public.rate_limits
  set request_count = request_count + 1, updated_at = v_now
  where bucket_key = p_bucket_key;
  return true;
end;
$$;

revoke execute on function private.check_rate_limit(text, integer, integer) from PUBLIC, anon, authenticated;
grant execute on function private.check_rate_limit(text, integer, integer) to service_role;

create or replace function private.lookup_student_result(
  p_roll_number text,
  p_dob date
)
returns table (
  result_id uuid,
  roll_number text,
  student_name text,
  father_name text,
  photo_path text,
  course_title text,
  exam_name text,
  exam_session text,
  marks jsonb,
  total_marks numeric,
  obtained_marks numeric,
  percentage numeric,
  grade text,
  result_status text,
  certificate_number text,
  issue_date date
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id,
    s.roll_number,
    s.full_name,
    s.father_name,
    s.photo_path,
    coalesce(c.title, '') as course_title,
    r.exam_name,
    r.exam_session,
    r.marks,
    r.total_marks,
    r.obtained_marks,
    r.percentage,
    r.grade,
    r.result_status,
    r.certificate_number,
    r.issue_date
  from public.results r
  join public.students s on s.id = r.student_id
  left join public.courses c on c.id = coalesce(r.course_id, s.course_id)
  where lower(s.roll_number) = lower(btrim(p_roll_number))
    and s.date_of_birth = p_dob
    and r.is_published = true
  order by r.issue_date desc nulls last, r.created_at desc
  limit 1;
$$;

revoke execute on function private.lookup_student_result(text, date) from PUBLIC, anon, authenticated;
grant execute on function private.lookup_student_result(text, date) to service_role;

create or replace function private.verify_employee_public(
  p_employee_id text
)
returns table (
  employee_id text,
  full_name text,
  photo_path text,
  role_title text,
  is_active boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    e.employee_id,
    e.full_name,
    e.photo_path,
    e.role_title,
    e.is_active
  from public.employees e
  where lower(e.employee_id) = lower(btrim(p_employee_id))
  limit 1;
$$;

revoke execute on function private.verify_employee_public(text) from PUBLIC, anon, authenticated;
grant execute on function private.verify_employee_public(text) to service_role;

-- ============================================================================
-- 8. Row-Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on EVERY table in public
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_logs enable row level security;
alter table public.hero_sliders enable row level security;
alter table public.highlights enable row level security;
alter table public.faculty enable row level security;
alter table public.certificates enable row level security;
alter table public.courses enable row level security;
alter table public.gallery_items enable row level security;
alter table public.reviews enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.students enable row level security;
alter table public.results enable row level security;
alter table public.employees enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.enquiries enable row level security;

-- Public-read content policies + Admin full-CRUD policies
create policy "Public read site_settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admin update site_settings" on public.site_settings
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admin insert site_settings" on public.site_settings
  for insert to authenticated
  with check ((select private.is_admin()));

-- admin_users: admins can read themselves; super_admin manages all
create policy "Admin read own admin_users" on public.admin_users
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_super_admin()));
create policy "Super admin insert admin_users" on public.admin_users
  for insert to authenticated
  with check ((select private.is_super_admin()));
create policy "Super admin update admin_users" on public.admin_users
  for update to authenticated
  using ((select private.is_super_admin()))
  with check ((select private.is_super_admin()));
create policy "Super admin delete admin_users" on public.admin_users
  for delete to authenticated
  using ((select private.is_super_admin()));

-- rate_limits: no anon/authenticated policies (service_role only)

-- audit_logs: admin read & insert only
create policy "Admin read audit_logs" on public.audit_logs
  for select to authenticated using ((select private.is_admin()));
create policy "Admin insert audit_logs" on public.audit_logs
  for insert to authenticated with check ((select private.is_admin()));

-- Macro-style explicit policies for public catalog tables
create policy "Public read active hero_sliders" on public.hero_sliders
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert hero_sliders" on public.hero_sliders
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update hero_sliders" on public.hero_sliders
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete hero_sliders" on public.hero_sliders
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active highlights" on public.highlights
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert highlights" on public.highlights
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update highlights" on public.highlights
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete highlights" on public.highlights
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active faculty" on public.faculty
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert faculty" on public.faculty
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update faculty" on public.faculty
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete faculty" on public.faculty
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active certificates" on public.certificates
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert certificates" on public.certificates
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update certificates" on public.certificates
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete certificates" on public.certificates
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active courses" on public.courses
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert courses" on public.courses
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update courses" on public.courses
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete courses" on public.courses
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active gallery_items" on public.gallery_items
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert gallery_items" on public.gallery_items
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update gallery_items" on public.gallery_items
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete gallery_items" on public.gallery_items
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read published reviews" on public.reviews
  for select to anon, authenticated using (is_published = true or (select private.is_admin()));
create policy "Admin insert reviews" on public.reviews
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update reviews" on public.reviews
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete reviews" on public.reviews
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active product_categories" on public.product_categories
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert product_categories" on public.product_categories
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update product_categories" on public.product_categories
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete product_categories" on public.product_categories
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read active products" on public.products
  for select to anon, authenticated using (is_active = true or (select private.is_admin()));
create policy "Admin insert products" on public.products
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update products" on public.products
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete products" on public.products
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read blog_categories" on public.blog_categories
  for select to anon, authenticated using (true);
create policy "Admin insert blog_categories" on public.blog_categories
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update blog_categories" on public.blog_categories
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete blog_categories" on public.blog_categories
  for delete to authenticated using ((select private.is_admin()));

create policy "Public read published blog_posts" on public.blog_posts
  for select to anon, authenticated using (status = 'published' or (select private.is_admin()));
create policy "Admin insert blog_posts" on public.blog_posts
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update blog_posts" on public.blog_posts
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete blog_posts" on public.blog_posts
  for delete to authenticated using ((select private.is_admin()));

-- Strictly private tables: ADMIN ONLY (public writes happen via validated server API routes)
create policy "Admin full orders" on public.orders
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin full order_items" on public.order_items
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin full students" on public.students
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin full results" on public.results
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin full employees" on public.employees
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin full enquiries" on public.enquiries
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Explicit Data API grants (anon reads public tables only; mutations only via admin/server)
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.hero_sliders, public.highlights, public.faculty,
  public.certificates, public.courses, public.gallery_items, public.reviews,
  public.product_categories, public.products, public.blog_categories, public.blog_posts
  to anon, authenticated;

grant insert, update, delete on public.site_settings, public.hero_sliders, public.highlights,
  public.faculty, public.certificates, public.courses, public.gallery_items, public.reviews,
  public.product_categories, public.products, public.blog_categories, public.blog_posts
  to authenticated;

grant select, insert, update, delete on public.orders, public.order_items, public.students,
  public.results, public.employees, public.enquiries, public.admin_users
  to authenticated;

grant select, insert on public.audit_logs to authenticated;

-- ============================================================================
-- 9. Supabase Storage Buckets & Policies
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml']),
  ('student-photos', 'student-photos', false, 2097152, array['image/jpeg','image/png','image/webp']),
  ('staff-photos', 'staff-photos', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- public-media: public read, admin SELECT/INSERT/UPDATE/DELETE (for upsert support)
create policy "Public read public-media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'public-media');
create policy "Admin insert public-media" on storage.objects
  for insert to authenticated with check (bucket_id = 'public-media' and (select private.is_admin()));
create policy "Admin update public-media" on storage.objects
  for update to authenticated
  using (bucket_id = 'public-media' and (select private.is_admin()))
  with check (bucket_id = 'public-media' and (select private.is_admin()));
create policy "Admin delete public-media" on storage.objects
  for delete to authenticated using (bucket_id = 'public-media' and (select private.is_admin()));

-- Private student-photos & staff-photos: admin only (server uses signed URLs after lookup)
create policy "Admin select private photos" on storage.objects
  for select to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and (select private.is_admin()));
create policy "Admin insert private photos" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('student-photos', 'staff-photos') and (select private.is_admin()));
create policy "Admin update private photos" on storage.objects
  for update to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and (select private.is_admin()))
  with check (bucket_id in ('student-photos', 'staff-photos') and (select private.is_admin()));
create policy "Admin delete private photos" on storage.objects
  for delete to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and (select private.is_admin()));
