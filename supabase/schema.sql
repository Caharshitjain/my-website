-- Fintrex Venture initial database schema.
-- Review and apply in Supabase SQL Editor after creating your own project.
create extension if not exists pgcrypto;

create type public.ipo_segment as enum ('MAINBOARD', 'SME');
create type public.ipo_grade as enum ('AA+', 'AA', 'A', 'BB+', 'BB', 'B', 'C');
create type public.ipo_status as enum ('DRAFT', 'UPCOMING', 'OPEN', 'CLOSED', 'LISTED', 'WITHDRAWN');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user','analyst','admin')),
  created_at timestamptz not null default now()
);
create table public.ipos (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  slug text unique not null,
  segment public.ipo_segment not null,
  status public.ipo_status not null default 'DRAFT',
  price_band text,
  issue_size text,
  open_date date,
  close_date date,
  listing_date date,
  grade public.ipo_grade,
  basic_summary text,
  detailed_report_path text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.ipo_factor_scores (
  id uuid primary key default gen_random_uuid(),
  ipo_id uuid not null references public.ipos(id) on delete cascade,
  factor_key text not null check (factor_key in ('business_industry','financials','valuation','management','issue_objective','market_demand')),
  score numeric(5,2) check (score >= 0 and score <= 10),
  analyst_comment text,
  unique (ipo_id, factor_key)
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('monthly','annual')),
  amount_paise integer not null,
  status text not null default 'pending' check (status in ('pending','active','cancelled','expired','failed')),
  razorpay_subscription_id text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- Create a profile for each new auth user. Role always defaults to 'user'.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'user');
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Role checks are performed inside PostgreSQL policies, not trusted from browser input.
create or replace function public.has_staff_role()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin','analyst')
  );
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.ipos enable row level security;
alter table public.ipo_factor_scores enable row level security;
alter table public.subscriptions enable row level security;

-- Profiles: users can read their own profile; role changes are not allowed through client policies.
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "admin manage profiles" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public visitors can read published IPO summaries. Staff can read all IPO records.
create policy "public read published IPOs" on public.ipos
  for select to anon, authenticated using (is_published = true);
create policy "staff read all IPOs" on public.ipos
  for select to authenticated using (public.has_staff_role());
create policy "staff insert IPOs" on public.ipos
  for insert to authenticated with check (public.has_staff_role());
create policy "staff update IPOs" on public.ipos
  for update to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "admin delete IPOs" on public.ipos
  for delete to authenticated using (public.is_admin());

-- Detailed factor commentary is staff-only in this first version.
create policy "staff manage factor scores" on public.ipo_factor_scores
  for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());

-- Users can read their own subscription records. Server-verified payment functions will update status.
create policy "read own subscriptions" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "admin manage subscriptions" on public.subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Do not add a client-side insert/update policy for subscription status or payment IDs.
-- Configure a private Storage bucket named 'premium-reports' and staff-only upload policies
-- in the next implementation step. Never expose service-role credentials in browser code.
