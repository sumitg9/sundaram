-- ============================================================================
-- Sundaram ("The beauty of devotion") — Initial PostgreSQL Schema & RLS
-- Version: 1.0.0
-- ============================================================================

create extension if not exists pgcrypto;

-- Dedicated private schema for security-definer authorization helpers
create schema if not exists private;

-- ============================================================================
-- 1. PROFILES & ROLE-BASED ACCESS CONTROL
-- ============================================================================

create type public.app_role as enum ('super_admin', 'content_manager', 'sales_manager');
create type public.product_status as enum ('active', 'draft', 'discontinued', 'seasonal');
create type public.supply_status as enum ('in_stock', 'made_to_order', 'bulk_ready', 'limited');
create type public.enquiry_type as enum (
  'general',
  'product',
  'retail',
  'wholesale',
  'distribution',
  'bulk_order',
  'corporate_gifting'
);
create type public.enquiry_status as enum (
  'new',
  'contacted',
  'follow_up_required',
  'quotation_sent',
  'negotiation',
  'converted',
  'lost',
  'closed'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index user_roles_user_id_idx on public.user_roles (user_id);
create index user_roles_role_idx on public.user_roles (role);

-- Automatically create profile row on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Authoritative role-check helper (reads auth.uid() internally — zero IDOR risk)
create or replace function private.has_any_role(allowed_roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.profiles p on p.id = ur.user_id
    where ur.user_id = (select auth.uid())
      and p.is_active = true
      and ur.role = any(allowed_roles)
  );
$$;

grant usage on schema private to authenticated;
revoke all on function private.has_any_role(public.app_role[]) from public, anon;
grant execute on function private.has_any_role(public.app_role[]) to authenticated;

-- ============================================================================
-- 2. CATEGORIES & SUBCATEGORIES
-- ============================================================================

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text,
  description text,
  image_url text,
  accent_color text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index categories_published_order_idx on public.categories (is_published, display_order);

create trigger categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subcategories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index subcategories_category_id_idx on public.subcategories (category_id);

create trigger subcategories_updated_at
  before update on public.subcategories
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. PRODUCTS & RELATED CATALOG TABLES
-- ============================================================================

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  name text not null,
  slug text not null unique,
  sku text not null unique,
  short_description text not null,
  description text not null,
  fragrance_family text not null,
  fragrance_notes text[] not null default '{}',
  burn_time text,
  stick_count text,
  stick_length text,
  packaging_details text,
  badges text[] not null default '{}',
  status public.product_status not null default 'active',
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_published boolean not null default true,
  -- Configurable public wholesale specifications
  show_wholesale_info boolean not null default true,
  wholesale_packaging text,
  moq text,
  bulk_supply_available boolean not null default true,
  custom_packaging_available boolean not null default false,
  manufacturing_lead_time text,
  supply_status public.supply_status not null default 'in_stock',
  -- SEO & Display
  seo_title text,
  seo_description text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index products_category_id_idx on public.products (category_id);
create index products_subcategory_id_idx on public.products (subcategory_id);
create index products_published_status_idx on public.products (is_published, status, display_order);
create index products_featured_idx on public.products (is_featured, is_bestseller, is_new_arrival) where is_published = true;

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Confidential internal manufacturing / cost data (admin-only, never exposed publicly)
create table public.product_internal_details (
  product_id uuid primary key references public.products(id) on delete cascade,
  internal_cost_notes text,
  raw_material_source text,
  internal_margin_notes text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger product_internal_details_updated_at
  before update on public.product_internal_details
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_id_idx on public.product_images (product_id, sort_order);

create table public.product_features (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  feature_text text not null,
  sort_order integer not null default 0
);

create index product_features_product_id_idx on public.product_features (product_id, sort_order);

create table public.product_pack_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  stick_count text,
  net_weight text,
  packaging_type text,
  sort_order integer not null default 0
);

create index product_pack_sizes_product_id_idx on public.product_pack_sizes (product_id, sort_order);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_name text not null,
  sku_suffix text,
  pack_format text,
  is_available boolean not null default true,
  sort_order integer not null default 0
);

create index product_variants_product_id_idx on public.product_variants (product_id, sort_order);

-- ============================================================================
-- 4. TESTIMONIALS, CMS & SITE SETTINGS
-- ============================================================================

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  business_name text,
  role_title text,
  location text,
  quote text not null,
  partner_type text not null default 'Retailer',
  is_approved boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index testimonials_approved_order_idx on public.testimonials (is_approved, display_order);

create trigger testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

create table public.manufacturing_capabilities (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null,
  subtitle text,
  description text not null,
  metric_value text,
  metric_label text,
  image_url text,
  step_number integer,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger manufacturing_capabilities_updated_at
  before update on public.manufacturing_capabilities
  for each row execute function public.set_updated_at();

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  description text,
  is_public boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  eyebrow text,
  title text not null,
  subtitle text,
  body text,
  cta_primary_label text,
  cta_primary_href text,
  cta_secondary_label text,
  cta_secondary_href text,
  image_url text,
  metadata jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create trigger homepage_sections_updated_at
  before update on public.homepage_sections
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. ENQUIRY & INTERNAL CRM TABLES
-- ============================================================================

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('SND-' || to_char(now(), 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  enquiry_type public.enquiry_type not null default 'general',
  status public.enquiry_status not null default 'new',
  business_name text,
  contact_person text not null,
  email text not null,
  phone text not null,
  city text,
  state text,
  country text default 'India',
  business_type text,
  interested_categories text[] not null default '{}',
  estimated_order_quantity text,
  expected_purchase_frequency text,
  subject text,
  message text not null,
  source_page text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_type_created_idx on public.enquiries (enquiry_type, created_at desc);
create index enquiries_email_idx on public.enquiries (email);

create trigger enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

create table public.enquiry_products (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  sku text,
  requested_quantity text,
  created_at timestamptz not null default now()
);

create index enquiry_products_enquiry_id_idx on public.enquiry_products (enquiry_id);
create index enquiry_products_product_id_idx on public.enquiry_products (product_id);

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  note text not null,
  status_snapshot public.enquiry_status,
  created_at timestamptz not null default now()
);

create index enquiry_notes_enquiry_id_idx on public.enquiry_notes (enquiry_id, created_at desc);
create index enquiry_notes_author_id_idx on public.enquiry_notes (author_id);

create table public.enquiry_assignments (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null unique references public.enquiries(id) on delete cascade,
  assigned_to uuid not null references public.profiles(id) on delete restrict,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now()
);

create index enquiry_assignments_assigned_to_idx on public.enquiry_assignments (assigned_to);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text default 'footer',
  is_active boolean not null default true,
  subscribed_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_actor_id_idx on public.audit_logs (actor_id);

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.product_internal_details enable row level security;
alter table public.product_images enable row level security;
alter table public.product_features enable row level security;
alter table public.product_pack_sizes enable row level security;
alter table public.product_variants enable row level security;
alter table public.testimonials enable row level security;
alter table public.manufacturing_capabilities enable row level security;
alter table public.site_settings enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_products enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.enquiry_assignments enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles & User Roles
create policy "Users can view own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Admins can view all profiles"
  on public.profiles for select to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager', 'content_manager']::public.app_role[])));

create policy "Super admins manage profiles"
  on public.profiles for all to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy "Users can read own roles"
  on public.user_roles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Super admins manage user roles"
  on public.user_roles for all to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

-- Categories & Subcategories (Public read published; Super Admin + Content Manager manage)
create policy "Public read published categories"
  on public.categories for select to anon, authenticated
  using (is_published = true);

create policy "Content editors manage categories"
  on public.categories for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read published subcategories"
  on public.subcategories for select to anon, authenticated
  using (is_published = true);

create policy "Content editors manage subcategories"
  on public.subcategories for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

-- Products & Child Tables
create policy "Public read published products"
  on public.products for select to anon, authenticated
  using (is_published = true);

create policy "Staff read all products"
  on public.products for select to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager', 'sales_manager']::public.app_role[])));

create policy "Content editors manage products"
  on public.products for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Super admins manage internal product details"
  on public.product_internal_details for all to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy "Public read published product images"
  on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published = true));

create policy "Content editors manage product images"
  on public.product_images for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read published product features"
  on public.product_features for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published = true));

create policy "Content editors manage product features"
  on public.product_features for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read published product pack sizes"
  on public.product_pack_sizes for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published = true));

create policy "Content editors manage product pack sizes"
  on public.product_pack_sizes for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read published product variants"
  on public.product_variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published = true));

create policy "Content editors manage product variants"
  on public.product_variants for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

-- Testimonials, Manufacturing, Site Settings, Homepage Sections
create policy "Public read approved testimonials"
  on public.testimonials for select to anon, authenticated
  using (is_approved = true);

create policy "Content editors manage testimonials"
  on public.testimonials for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read published manufacturing capabilities"
  on public.manufacturing_capabilities for select to anon, authenticated
  using (is_published = true);

create policy "Content editors manage manufacturing capabilities"
  on public.manufacturing_capabilities for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

create policy "Public read public site settings"
  on public.site_settings for select to anon, authenticated
  using (is_public = true);

create policy "Super admins manage site settings"
  on public.site_settings for all to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy "Content managers update public site settings"
  on public.site_settings for update to authenticated
  using (is_public = true and (select private.has_any_role(array['content_manager']::public.app_role[])))
  with check (is_public = true and (select private.has_any_role(array['content_manager']::public.app_role[])));

create policy "Public read published homepage sections"
  on public.homepage_sections for select to anon, authenticated
  using (is_published = true);

create policy "Content editors manage homepage sections"
  on public.homepage_sections for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[])));

-- Enquiries & CRM (Strictly private read; validated public insert)
create policy "Public submit enquiries"
  on public.enquiries for insert to anon, authenticated
  with check (
    char_length(trim(contact_person)) >= 2
    and char_length(trim(email)) >= 5
    and char_length(trim(phone)) >= 6
    and char_length(trim(message)) >= 5
    and status = 'new'
  );

create policy "Sales and super admins manage enquiries"
  on public.enquiries for select to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])));

create policy "Sales and super admins update enquiries"
  on public.enquiries for update to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])));

create policy "Super admins delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy "Public attach products to enquiries"
  on public.enquiry_products for insert to anon, authenticated
  with check (char_length(trim(product_name)) >= 1);

create policy "Sales and super admins read enquiry products"
  on public.enquiry_products for select to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])));

create policy "Sales and super admins manage enquiry notes"
  on public.enquiry_notes for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])))
  with check (
    (select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[]))
    and author_id = (select auth.uid())
  );

create policy "Sales and super admins manage enquiry assignments"
  on public.enquiry_assignments for all to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])));

-- Newsletter & Audit Logs
create policy "Public subscribe to newsletter"
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (char_length(trim(email)) >= 5);

create policy "Super admins and sales read subscribers"
  on public.newsletter_subscribers for select to authenticated
  using ((select private.has_any_role(array['super_admin', 'sales_manager']::public.app_role[])));

create policy "Admins insert audit logs"
  on public.audit_logs for insert to authenticated
  with check ((select private.has_any_role(array['super_admin', 'content_manager', 'sales_manager']::public.app_role[])));

create policy "Super admins read audit logs"
  on public.audit_logs for select to authenticated
  using ((select private.has_any_role(array['super_admin']::public.app_role[])));

-- Explicit schema & table grants for PostgREST Data API
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.subcategories, public.products, public.product_images,
  public.product_features, public.product_pack_sizes, public.product_variants,
  public.testimonials, public.manufacturing_capabilities, public.site_settings, public.homepage_sections
  to anon, authenticated;
grant insert on public.enquiries, public.enquiry_products, public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
