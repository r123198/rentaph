-- Service contacts directory for maintenance
-- Stores businesses/people the landlord can contact for repairs

create table if not exists public.service_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  phone text,
  specialty text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.service_contacts enable row level security;

create policy "Users can view own contacts" on public.service_contacts
  for select using (auth.uid() = user_id);

create policy "Users can insert own contacts" on public.service_contacts
  for insert with check (auth.uid() = user_id);

create policy "Users can update own contacts" on public.service_contacts
  for update using (auth.uid() = user_id);

create policy "Users can delete own contacts" on public.service_contacts
  for delete using (auth.uid() = user_id);

create trigger service_contacts_updated_at
  before update on public.service_contacts
  for each row execute function public.update_updated_at();
