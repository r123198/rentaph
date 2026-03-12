-- Properties table: parent entity for units
-- A user can own multiple properties (house, apartment building, pad complex, etc.)
-- Each property can contain multiple units

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  type text not null default 'apartment' check (type in ('apartment', 'house', 'pad', 'condo', 'dormitory', 'other')),
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS
alter table public.properties enable row level security;

create policy "Users can view own properties" on public.properties
  for select using (auth.uid() = user_id);

create policy "Users can insert own properties" on public.properties
  for insert with check (auth.uid() = user_id);

create policy "Users can update own properties" on public.properties
  for update using (auth.uid() = user_id);

create policy "Users can delete own properties" on public.properties
  for delete using (auth.uid() = user_id);

-- Add property_id to units (nullable for backward compat with existing data)
alter table public.units add column if not exists property_id uuid references public.properties(id) on delete set null;

-- Updated_at trigger for properties
create or replace function public.handle_properties_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger properties_updated_at
  before update on public.properties
  for each row execute function public.handle_properties_updated_at();

-- Enable realtime
alter publication supabase_realtime add table public.properties;
