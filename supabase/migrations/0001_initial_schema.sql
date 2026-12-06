-- ============================================================
-- Nilam Realty Holdings — initial schema
-- Supabase (PostgreSQL) migration
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

create type public.app_role as enum ('owner', 'admin');

create type public.owner_type as enum ('individual', 'company', 'estate_owner');

create type public.verification_status as enum (
  'unverified', 'pending', 'verified', 'rejected'
);

create type public.property_type as enum (
  'land', 'house', 'apartment', 'villa', 'commercial',
  'estate', 'beachfront', 'tea_estate', 'investment'
);

create type public.property_purpose as enum ('sale', 'rent', 'lease');

create type public.property_status as enum (
  'draft', 'pending_review', 'published', 'rejected',
  'sold', 'rented', 'archived'
);

create type public.featured_status as enum (
  'not_featured', 'payment_pending', 'payment_sent', 'under_review',
  'featured_active', 'featured_rejected', 'featured_expired'
);

create type public.inquiry_status as enum (
  'new', 'contacted', 'viewing_scheduled', 'negotiating', 'closed', 'lost'
);

create type public.payment_method as enum ('bank_deposit', 'mobile_payment');

-- ============================================================
-- TABLES
-- ============================================================

-- Profiles: one row per Supabase Auth user.
-- Owner contact data lives here and must NEVER be exposed publicly.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'owner',
  full_name text not null,
  email text,
  phone text,
  whatsapp text,
  owner_type public.owner_type default 'individual',
  district text,
  city text,
  address text,
  verification_status public.verification_status default 'pending',
  public_contact_hidden boolean default true,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  slug text unique not null,
  type public.property_type not null,
  purpose public.property_purpose not null,
  price numeric(14, 2),
  price_label text,
  district text not null,
  city text not null,
  address_summary text,
  private_address text,
  map_lat numeric(10, 7),
  map_lng numeric(10, 7),
  land_size numeric(10, 2),
  land_unit text,
  bedrooms integer,
  bathrooms integer,
  floors integer,
  parking integer,
  road_access text,
  road_width text,
  description text,
  short_description text,
  features text[] default '{}',
  amenities text[] default '{}',
  legal_checklist jsonb default '{}'::jsonb,
  nearby_places jsonb default '[]'::jsonb,
  status public.property_status default 'draft',
  rejection_reason text,
  is_verified boolean default false,
  is_featured boolean default false,
  featured_status public.featured_status default 'not_featured',
  featured_requested_at timestamptz,
  featured_activated_at timestamptz,
  featured_expires_at timestamptz,
  views_count integer default 0,
  inquiry_count integer default 0,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index properties_owner_id_idx on public.properties (owner_id);
create index properties_status_idx on public.properties (status);
create index properties_district_idx on public.properties (district);
create index properties_type_idx on public.properties (type);
create index properties_purpose_idx on public.properties (purpose);
create index properties_featured_idx
  on public.properties (is_featured, featured_status)
  where status = 'published';
create index properties_published_at_idx
  on public.properties (published_at desc)
  where status = 'published';

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  r2_key text not null,
  public_url text not null,
  file_name text,
  content_type text,
  size_bytes integer,
  alt_text text,
  sort_order integer default 0,
  is_primary boolean default false,
  uploaded_by uuid references public.profiles (id),
  created_at timestamptz default now()
);

create index property_images_property_id_idx
  on public.property_images (property_id, sort_order);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties (id) on delete set null,
  buyer_name text not null,
  buyer_phone text not null,
  buyer_whatsapp text,
  buyer_email text,
  preferred_viewing_date date,
  message text,
  status public.inquiry_status default 'new',
  assigned_to uuid references public.profiles (id),
  admin_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index inquiries_property_id_idx on public.inquiries (property_id);
create index inquiries_status_idx on public.inquiries (status);
create index inquiries_created_at_idx on public.inquiries (created_at desc);

create table public.featured_listing_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(10, 2) default 1000,
  currency text default 'LKR',
  status public.featured_status default 'payment_pending',
  payment_method public.payment_method,
  payment_reference text,
  payment_screenshot_r2_key text,
  payment_screenshot_url text,
  owner_note text,
  admin_note text,
  rejected_reason text,
  requested_at timestamptz default now(),
  payment_sent_at timestamptz,
  verified_by uuid references public.profiles (id),
  verified_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index featured_requests_property_id_idx
  on public.featured_listing_requests (property_id);
create index featured_requests_owner_id_idx
  on public.featured_listing_requests (owner_id);
create index featured_requests_status_idx
  on public.featured_listing_requests (status);

create table public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles (id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index admin_activity_logs_created_at_idx
  on public.admin_activity_logs (created_at desc);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- True when the current auth user has the admin role.
-- SECURITY DEFINER so it can be used inside RLS policies on profiles
-- without infinite recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ============================================================
-- TRIGGERS
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

create trigger featured_requests_set_updated_at
  before update on public.featured_listing_requests
  for each row execute function public.set_updated_at();

-- Create a profile row for every new Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, email, full_name, phone, whatsapp, role, public_contact_hidden
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'New User'),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'phone',
    coalesce(
      (new.raw_user_meta_data ->> 'role')::public.app_role,
      'owner'::public.app_role
    ),
    true
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep properties.inquiry_count in sync.
create or replace function public.increment_property_inquiry_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.property_id is not null then
    update public.properties
    set inquiry_count = inquiry_count + 1
    where id = new.property_id;
  end if;
  return new;
end;
$$;

create trigger inquiries_increment_property_count
  after insert on public.inquiries
  for each row execute function public.increment_property_inquiry_count();

-- ============================================================
-- ADMIN RPC FUNCTIONS
-- All are SECURITY DEFINER and verify the caller is an admin.
-- Owners can never publish or feature their own listings directly.
-- ============================================================

create or replace function public.publish_property(property_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can publish properties';
  end if;

  update public.properties
  set status = 'published',
      is_verified = true,
      rejection_reason = null,
      published_at = now()
  where id = property_id;

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id)
  values (auth.uid(), 'publish_property', 'property', property_id);
end;
$$;

create or replace function public.reject_property(property_id uuid, reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can reject properties';
  end if;

  update public.properties
  set status = 'rejected',
      rejection_reason = reason
  where id = property_id;

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'reject_property', 'property', property_id,
          jsonb_build_object('reason', reason));
end;
$$;

create or replace function public.activate_featured_listing(request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.featured_listing_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Only admins can activate featured listings';
  end if;

  select * into req from public.featured_listing_requests where id = request_id;
  if not found then
    raise exception 'Featured listing request not found';
  end if;

  update public.featured_listing_requests
  set status = 'featured_active',
      verified_by = auth.uid(),
      verified_at = now(),
      expires_at = now() + interval '30 days'
  where id = request_id;

  update public.properties
  set is_featured = true,
      featured_status = 'featured_active',
      featured_activated_at = now(),
      featured_expires_at = now() + interval '30 days'
  where id = req.property_id;

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'activate_featured_listing', 'featured_listing_request',
          request_id, jsonb_build_object('property_id', req.property_id));
end;
$$;

create or replace function public.reject_featured_listing(request_id uuid, reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.featured_listing_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Only admins can reject featured listings';
  end if;

  select * into req from public.featured_listing_requests where id = request_id;
  if not found then
    raise exception 'Featured listing request not found';
  end if;

  update public.featured_listing_requests
  set status = 'featured_rejected',
      rejected_reason = reason,
      verified_by = auth.uid(),
      verified_at = now()
  where id = request_id;

  update public.properties
  set is_featured = false,
      featured_status = 'featured_rejected'
  where id = req.property_id;

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'reject_featured_listing', 'featured_listing_request',
          request_id,
          jsonb_build_object('property_id', req.property_id, 'reason', reason));
end;
$$;

-- Anonymous-safe page view counter for published properties.
create or replace function public.increment_property_views(property_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.properties
  set views_count = views_count + 1
  where slug = property_slug and status = 'published';
end;
$$;

-- ============================================================
-- PRIVACY GUARD TRIGGER
-- Owners cannot self-publish or self-feature even via direct
-- UPDATE, regardless of what the client sends.
-- ============================================================

create or replace function public.guard_owner_property_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  -- Non-admins may only move between draft / pending_review / rejected.
  if new.status is distinct from old.status
     and new.status not in ('draft', 'pending_review') then
    raise exception 'Only Nilam Realty admins can set this listing status';
  end if;

  -- Non-admins can never flip featured/verified flags or featured dates.
  new.is_featured := old.is_featured;
  new.is_verified := old.is_verified;
  new.featured_activated_at := old.featured_activated_at;
  new.featured_expires_at := old.featured_expires_at;
  new.published_at := old.published_at;
  new.views_count := old.views_count;
  new.inquiry_count := old.inquiry_count;

  -- Owners may only move featured_status along the request/payment path.
  if new.featured_status is distinct from old.featured_status
     and new.featured_status not in ('not_featured', 'payment_pending', 'payment_sent') then
    raise exception 'Only Nilam Realty admins can change this featured status';
  end if;

  return new;
end;
$$;

create trigger properties_guard_owner_update
  before update on public.properties
  for each row execute function public.guard_owner_property_update();

-- Owners can only insert safe initial values.
create or replace function public.guard_owner_property_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if new.status not in ('draft', 'pending_review') then
    new.status := 'pending_review';
  end if;
  new.is_featured := false;
  new.is_verified := false;
  new.published_at := null;
  new.views_count := 0;
  new.inquiry_count := 0;
  if new.featured_status not in ('not_featured', 'payment_pending') then
    new.featured_status := 'not_featured';
  end if;

  return new;
end;
$$;

create trigger properties_guard_owner_insert
  before insert on public.properties
  for each row execute function public.guard_owner_property_insert();

-- ============================================================
-- PUBLIC PRIVACY VIEWS
-- Public pages read ONLY from these views. They never join
-- profiles, so owner contact details cannot leak.
-- ============================================================

create or replace view public.published_properties_public
with (security_invoker = off)
as
select
  p.id,
  p.slug,
  p.title,
  p.type,
  p.purpose,
  p.price,
  p.price_label,
  p.district,
  p.city,
  p.address_summary,
  p.land_size,
  p.land_unit,
  p.bedrooms,
  p.bathrooms,
  p.parking,
  p.road_access,
  p.description,
  p.short_description,
  p.features,
  p.amenities,
  p.legal_checklist,
  p.nearby_places,
  p.status,
  p.is_verified,
  p.is_featured,
  p.featured_status,
  p.views_count,
  p.inquiry_count,
  p.published_at,
  p.created_at,
  (
    select pi.public_url
    from public.property_images pi
    where pi.property_id = p.id
    order by pi.is_primary desc, pi.sort_order asc, pi.created_at asc
    limit 1
  ) as primary_image_url
from public.properties p
where p.status = 'published';

create or replace view public.published_property_images_public
with (security_invoker = off)
as
select
  pi.id,
  pi.property_id,
  pi.public_url,
  pi.alt_text,
  pi.sort_order,
  pi.is_primary,
  pi.created_at
from public.property_images pi
join public.properties p on p.id = pi.property_id
where p.status = 'published';

-- Safe per-owner stats (no buyer contact details).
create or replace view public.owner_listing_stats
with (security_invoker = on)
as
select
  p.owner_id,
  count(*)::integer as total_listings,
  count(*) filter (where p.status = 'pending_review')::integer as pending_review,
  count(*) filter (where p.status = 'published')::integer as published,
  count(*) filter (where p.status = 'rejected')::integer as rejected,
  count(*) filter (where p.status = 'sold')::integer as sold,
  count(*) filter (where p.status = 'rented')::integer as rented,
  coalesce(sum(p.inquiry_count), 0)::integer as total_inquiries,
  count(*) filter (
    where p.is_featured and p.featured_status = 'featured_active'
  )::integer as featured_active_count,
  coalesce(sum(p.views_count), 0)::integer as total_views
from public.properties p
group by p.owner_id;

-- Views owned by postgres bypass RLS on base tables (security_invoker=off),
-- which is what makes the public views safe AND readable by anon.
grant select on public.published_properties_public to anon, authenticated;
grant select on public.published_property_images_public to anon, authenticated;
grant select on public.owner_listing_stats to authenticated;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.featured_listing_requests enable row level security;
alter table public.admin_activity_logs enable row level security;

-- ---------- profiles ----------

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      id = auth.uid()
      -- users cannot promote themselves or self-verify
      and role = (select p.role from public.profiles p where p.id = auth.uid())
      and verification_status = (
        select p.verification_status from public.profiles p where p.id = auth.uid()
      )
    )
  );

-- No anon access to profiles at all. No insert policy: rows come from the
-- handle_new_user trigger (security definer).

-- ---------- properties ----------

create policy "properties_select_published"
  on public.properties for select
  to anon, authenticated
  using (status = 'published');

create policy "properties_select_own"
  on public.properties for select
  to authenticated
  using (owner_id = auth.uid() or public.is_admin());

create policy "properties_insert_own"
  on public.properties for insert
  to authenticated
  with check (owner_id = auth.uid() or public.is_admin());

create policy "properties_update_own"
  on public.properties for update
  to authenticated
  using (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and status in ('draft', 'pending_review', 'rejected', 'published')
    )
  )
  with check (owner_id = auth.uid() or public.is_admin());
-- NOTE: published is included in USING only so owners can request featuring
-- on their live listings; the guard trigger blocks every other change of
-- consequence (status, flags, counters) for non-admins.

create policy "properties_delete_own_draft"
  on public.properties for delete
  to authenticated
  using (
    public.is_admin()
    or (owner_id = auth.uid() and status in ('draft', 'rejected'))
  );

-- ---------- property_images ----------

create policy "property_images_select_published"
  on public.property_images for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.properties p
      where p.id = property_id and p.status = 'published'
    )
  );

create policy "property_images_select_own"
  on public.property_images for select
  to authenticated
  using (owner_id = auth.uid() or public.is_admin());

create policy "property_images_insert_own"
  on public.property_images for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and exists (
        select 1 from public.properties p
        where p.id = property_id and p.owner_id = auth.uid()
      )
    )
  );

create policy "property_images_update_own"
  on public.property_images for update
  to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy "property_images_delete_own"
  on public.property_images for delete
  to authenticated
  using (owner_id = auth.uid() or public.is_admin());

-- ---------- inquiries ----------
-- Buyer contact details are private: only admins can read inquiries.
-- Owners see aggregate counts via properties.inquiry_count and
-- owner_listing_stats.

create policy "inquiries_insert_public"
  on public.inquiries for insert
  to anon, authenticated
  with check (
    property_id is null
    or exists (
      select 1 from public.properties p
      where p.id = property_id and p.status = 'published'
    )
  );

create policy "inquiries_select_admin"
  on public.inquiries for select
  to authenticated
  using (public.is_admin());

create policy "inquiries_update_admin"
  on public.inquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "inquiries_delete_admin"
  on public.inquiries for delete
  to authenticated
  using (public.is_admin());

-- ---------- featured_listing_requests ----------

create policy "featured_requests_select_own"
  on public.featured_listing_requests for select
  to authenticated
  using (owner_id = auth.uid() or public.is_admin());

create policy "featured_requests_insert_own"
  on public.featured_listing_requests for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and status in ('payment_pending')
      and exists (
        select 1 from public.properties p
        where p.id = property_id and p.owner_id = auth.uid()
      )
    )
  );

create policy "featured_requests_update_own"
  on public.featured_listing_requests for update
  to authenticated
  using (
    public.is_admin()
    or (
      owner_id = auth.uid()
      and status in ('payment_pending', 'payment_sent')
    )
  )
  with check (
    public.is_admin()
    or (
      owner_id = auth.uid()
      -- owners can only record payment info / move to payment_sent;
      -- activation and rejection go through admin RPCs
      and status in ('payment_pending', 'payment_sent')
    )
  );

-- ---------- admin_activity_logs ----------

create policy "activity_logs_admin_select"
  on public.admin_activity_logs for select
  to authenticated
  using (public.is_admin());

create policy "activity_logs_admin_insert"
  on public.admin_activity_logs for insert
  to authenticated
  with check (public.is_admin());
