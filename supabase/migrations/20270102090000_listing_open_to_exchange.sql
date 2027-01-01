-- "Exchange possible" (badla / exchange offers welcome): a common ask on Pakistani phone
-- listings. Additive and safe: one boolean with a default, the seller sets it when posting, the
-- public pages read it. Owner to approve before this is applied (Pakfon, 2 Jan 2027).
alter table public.listings
  add column if not exists open_to_exchange boolean not null default false;

grant insert (open_to_exchange), update (open_to_exchange) on public.listings to authenticated;
grant select (open_to_exchange) on public.listings to anon, authenticated;

create index if not exists listings_open_to_exchange_active
  on public.listings (open_to_exchange) where status = 'active' and open_to_exchange;
