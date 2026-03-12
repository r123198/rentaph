-- Maintenance requests table
create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references public.units(id) on delete cascade not null,
  title text not null,
  description text,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  reported_by text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.maintenance_requests enable row level security;

create policy "Users can view maintenance of own units" on public.maintenance_requests
  for select using (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can insert maintenance to own units" on public.maintenance_requests
  for insert with check (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can update maintenance of own units" on public.maintenance_requests
  for update using (unit_id in (select id from public.units where user_id = auth.uid()));

create policy "Users can delete maintenance of own units" on public.maintenance_requests
  for delete using (unit_id in (select id from public.units where user_id = auth.uid()));

create trigger maintenance_updated_at
  before update on public.maintenance_requests
  for each row execute function public.update_updated_at();

alter publication supabase_realtime add table public.maintenance_requests;
