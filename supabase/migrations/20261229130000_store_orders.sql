-- Daam Store card orders (Bank Alfalah APG). Written only by the server (service role).
create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  total_pkr integer not null check (total_pkr > 0),
  lines jsonb not null,
  full_name text not null,
  phone text not null,
  email text not null,
  city text not null,
  address text not null,
  notes text,
  locale text not null default 'en',
  gateway text not null default 'alfalah',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.store_orders enable row level security;
-- No policies: only the service role (server) can read or write orders.

create index if not exists store_orders_created_at_idx on public.store_orders (created_at desc);
