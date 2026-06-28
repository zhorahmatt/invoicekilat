-- "Bill from" sender. Global business profile is the default; each invoice also
-- stores a snapshot (sender_*) captured at create time so editing the profile
-- later never rewrites historical invoices. Null snapshot => fall back to profile.

create table if not exists business_profile (
  id         uuid primary key default gen_random_uuid(),
  name       text not null default 'Invoice Kilat',
  email      text,
  address    text,
  user_id    uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into business_profile (name, email, address)
select 'Invoice Kilat', 'hello@invoicekilat.com', 'Jakarta'
where not exists (select 1 from business_profile);

alter table invoices
  add column if not exists sender_name    text,
  add column if not exists sender_email   text,
  add column if not exists sender_address text;
