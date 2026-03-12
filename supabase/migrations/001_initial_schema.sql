-- RentPH MVP Schema
-- Units, Tenants, and Meter Readings

-- Enable RLS
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;

-- Units table
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  base_rent numeric not null default 0,
  electric_rate numeric not null default 11.5,
  water_rate numeric not null default 25,
  status text not null default 'vacant' check (status in ('occupied', 'vacant', 'reserved', 'maintenance')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tenants table
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units(id) on delete cascade not null,
  name text not null,
  phone text,
  email text,
  move_in_date date default current_date,
  created_at timestamptz not null default now()
);

-- Meter readings table
create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units(id) on delete cascade not null,
  prev_electric numeric not null default 0,
  curr_electric numeric not null default 0,
  prev_water numeric not null default 0,
  curr_water numeric not null default 0,
  electric_cost numeric not null default 0,
  water_cost numeric not null default 0,
  total_bill numeric not null default 0,
  is_paid boolean not null default false,
  paid_at timestamptz,
  meter_photo_url text,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.units enable row level security;
alter table public.tenants enable row level security;
alter table public.readings enable row level security;

-- Policies: Users can only access their own data
create policy "Users can view own units" on public.units
  for select using (auth.uid() = user_id);

create policy "Users can insert own units" on public.units
  for insert with check (auth.uid() = user_id);

create policy "Users can update own units" on public.units
  for update using (auth.uid() = user_id);

create policy "Users can delete own units" on public.units
  for delete using (auth.uid() = user_id);

-- Tenants: access through unit ownership
create policy "Users can view tenants of own units" on public.tenants
  for select using (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can insert tenants to own units" on public.tenants
  for insert with check (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can update tenants of own units" on public.tenants
  for update using (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can delete tenants of own units" on public.tenants
  for delete using (unit_id in (select id from public.units where user_id = auth.uid()));

-- Readings: access through unit ownership
create policy "Users can view readings of own units" on public.readings
  for select using (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can insert readings to own units" on public.readings
  for insert with check (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can update readings of own units" on public.readings
  for update using (unit_id in (select id from public.units where user_id = auth.uid()));
