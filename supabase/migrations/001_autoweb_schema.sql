-- ============================================================================
-- AUTOWEB — Portfolio, Consultation Booking, Service Requests & Admin Schema
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Profiles & Admin Access Control
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'visitor' check (role in ('visitor', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email, 'visitor')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create policy "Users view own profile or admin views all"
  on public.profiles for select using (auth.uid() = id or public.is_admin());

-- 2. Website Settings (Admin-Editable Contact, Socials & Brand Info)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'AutoWeb',
  positioning text not null default 'Website Development | Business Automation | Digital Solutions',
  contact_email text not null default '[contact@autoweb-placeholder.com]',
  contact_phone text not null default '[+000 000 000 0000 — Editable in Admin]',
  whatsapp_number text not null default '',
  linkedin_url text not null default '',
  instagram_url text not null default '',
  location_label text not null default '[Location / Remote Worldwide — Editable in Admin]',
  footer_statement text not null default 'AutoWeb — Building Digital Experiences and Automating Business Growth.',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
create policy "Public read site settings" on public.site_settings for select using (true);
create policy "Admin manage site settings" on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- 3. Portfolio Projects
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in (
    'Website Development',
    'Business Automation',
    'Workflow Integration',
    'UI/UX Design'
  )),
  description text not null,
  technologies text[] not null default '{}',
  mockup_type text not null default 'website' check (mockup_type in ('website', 'workflow')),
  mockup_variant text not null default 'skincare',
  image_url text not null default '',
  live_url text not null default '',
  is_demo boolean not null default true,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;
create policy "Public read published projects" on public.portfolio_projects for select
  using (is_published = true or public.is_admin());
create policy "Admin manage projects" on public.portfolio_projects for all
  using (public.is_admin()) with check (public.is_admin());

-- 4. Consultation Bookings (with Slot Conflict Prevention)
create table if not exists public.consultation_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  full_name text not null,
  email text not null,
  phone text not null,
  business_name text not null,
  consultation_type text not null check (consultation_type in (
    'Website Development Consultation',
    'Business Automation Consultation',
    'Customer Journey Consultation',
    'General Business Technology Consultation'
  )),
  preferred_date date not null,
  preferred_time time not null,
  notes text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  owner_notified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.consultation_bookings enable row level security;
create policy "Admin manage consultation bookings" on public.consultation_bookings for all
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.prevent_consultation_overlap()
returns trigger
language plpgsql
as $$
declare
  v_conflict text;
begin
  if new.status in ('cancelled', 'completed') then
    return new;
  end if;

  select booking_reference into v_conflict
    from public.consultation_bookings b
   where b.id <> new.id
     and b.preferred_date = new.preferred_date
     and b.preferred_time = new.preferred_time
     and b.status in ('pending', 'confirmed')
   limit 1;

  if v_conflict is not null then
    raise exception 'SLOT_CONFLICT: That date and time slot is already reserved (%). Please pick another time.', v_conflict;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_consultation_overlap on public.consultation_bookings;
create trigger trg_prevent_consultation_overlap
  before insert or update on public.consultation_bookings
  for each row execute function public.prevent_consultation_overlap();

create or replace function public.create_consultation_booking(
  p_full_name text,
  p_email text,
  p_phone text,
  p_business_name text,
  p_consultation_type text,
  p_preferred_date date,
  p_preferred_time time,
  p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
  v_rec public.consultation_bookings%rowtype;
begin
  if coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_email), '') = '' or coalesce(trim(p_phone), '') = '' or coalesce(trim(p_notes), '') = '' then
    raise exception 'VALIDATION_ERROR: All required fields must be completed.';
  end if;

  if p_preferred_date < current_date then
    raise exception 'VALIDATION_ERROR: Consultation date cannot be in the past.';
  end if;

  v_ref := 'AW-CON-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.consultation_bookings (
    booking_reference, full_name, email, phone, business_name,
    consultation_type, preferred_date, preferred_time, notes, status
  ) values (
    v_ref, trim(p_full_name), trim(p_email), trim(p_phone), coalesce(nullif(trim(p_business_name), ''), 'Independent / Not Specified'),
    p_consultation_type, p_preferred_date, p_preferred_time, trim(p_notes), 'pending'
  ) returning * into v_rec;

  return to_jsonb(v_rec);
end;
$$;

create or replace function public.get_booked_consultation_slots(p_date date)
returns table (preferred_time time)
language sql
stable
security definer
set search_path = public
as $$
  select preferred_time
  from public.consultation_bookings
  where preferred_date = p_date
    and status in ('pending', 'confirmed');
$$;

-- 5. Service Requests
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  request_reference text unique not null,
  full_name text not null,
  email text not null,
  phone text not null,
  business_name text not null,
  service_required text not null check (service_required in (
    'Website Design and Development',
    'Business Automation',
    'Workflow Integration',
    'UI/UX Design',
    'Backend Development',
    'Customer Journey Automation'
  )),
  project_budget text not null default '',
  project_description text not null,
  preferred_start_date date,
  status text not null default 'new' check (status in ('new', 'in_review', 'quoted', 'in_progress', 'completed', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.service_requests enable row level security;
create policy "Admin manage service requests" on public.service_requests for all
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.create_service_request(
  p_full_name text,
  p_email text,
  p_phone text,
  p_business_name text,
  p_service_required text,
  p_project_budget text,
  p_project_description text,
  p_preferred_start_date date
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
  v_rec public.service_requests%rowtype;
begin
  if coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_email), '') = '' or coalesce(trim(p_phone), '') = '' or coalesce(trim(p_project_description), '') = '' then
    raise exception 'VALIDATION_ERROR: Please fill all required service request fields.';
  end if;

  v_ref := 'AW-SRV-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.service_requests (
    request_reference, full_name, email, phone, business_name,
    service_required, project_budget, project_description, preferred_start_date
  ) values (
    v_ref, trim(p_full_name), trim(p_email), trim(p_phone), coalesce(nullif(trim(p_business_name), ''), 'Independent / Not Specified'),
    p_service_required, coalesce(trim(p_project_budget), ''), trim(p_project_description), p_preferred_start_date
  ) returning * into v_rec;

  return to_jsonb(v_rec);
end;
$$;

-- 6. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;
create policy "Public submit contact messages" on public.contact_messages for insert
  with check (coalesce(trim(full_name), '') <> '' and coalesce(trim(email), '') <> '' and coalesce(trim(message), '') <> '');
create policy "Admin manage contact messages" on public.contact_messages for all
  using (public.is_admin()) with check (public.is_admin());

-- 7. Testimonials (Clearly Labelled Placeholders Until Admin Adds Real Reviews)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  company_role text not null,
  quote text not null,
  is_placeholder boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;
create policy "Public read published testimonials" on public.testimonials for select
  using (is_published = true or public.is_admin());
create policy "Admin manage testimonials" on public.testimonials for all
  using (public.is_admin()) with check (public.is_admin());

-- 8. Storage Bucket for Portfolio Project Images
insert into storage.buckets (id, name, public)
values ('autoweb-media', 'autoweb-media', true)
on conflict (id) do nothing;

create policy "Public read autoweb media" on storage.objects for select
  using (bucket_id = 'autoweb-media');
create policy "Admin upload autoweb media" on storage.objects for insert
  with check (bucket_id = 'autoweb-media' and public.is_admin());
create policy "Admin update autoweb media" on storage.objects for update
  using (bucket_id = 'autoweb-media' and public.is_admin());
create policy "Admin delete autoweb media" on storage.objects for delete
  using (bucket_id = 'autoweb-media' and public.is_admin());
