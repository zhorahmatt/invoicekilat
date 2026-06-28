-- Invoice Kilat schema. Auth-ready: user_id columns are nullable now,
-- so a later auth pass can populate + enforce them without a migration.

create extension if not exists "pgcrypto";

create table if not exists clients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text,
  initials   text not null,
  color      text not null default '#76766c',
  logo_url   text,
  user_id    uuid,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id          uuid primary key default gen_random_uuid(),
  number      text not null unique,
  client_id   uuid not null references clients(id) on delete restrict,
  currency    text not null default 'IDR' check (currency in ('IDR','USD','EUR')),
  status      text not null default 'draft' check (status in ('draft','sent','paid','overdue')),
  issue_date  date,
  due_date    date,
  include_ppn boolean not null default false,
  notes       text,
  user_id     uuid,
  created_at  timestamptz not null default now()
);

create table if not exists invoice_items (
  id          uuid primary key default gen_random_uuid(),
  invoice_id  uuid not null references invoices(id) on delete cascade,
  description text not null default '',
  qty         numeric not null default 1,
  rate        numeric not null default 0,
  position    int not null default 0
);

create index if not exists idx_invoices_status on invoices(status);
create index if not exists idx_invoices_created on invoices(created_at desc);
create index if not exists idx_items_invoice on invoice_items(invoice_id);

-- RLS intentionally left disabled in this pass (no auth UI yet).
-- When auth is added: enable RLS and add user_id = auth.uid() policies on all three tables.
