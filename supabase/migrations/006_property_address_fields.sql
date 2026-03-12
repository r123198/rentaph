-- Split property address into separate fields for PH addresses
alter table public.properties add column if not exists address_line text;
alter table public.properties add column if not exists barangay text;
alter table public.properties add column if not exists city text;
alter table public.properties add column if not exists province text;
alter table public.properties add column if not exists zip_code text;

-- Migrate existing address data to address_line
update public.properties set address_line = address where address is not null and address_line is null;
