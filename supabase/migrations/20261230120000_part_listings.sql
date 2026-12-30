-- PROPOSAL (owner review, 30 Dec): PC part listings on the marketplace.
-- Not applied to any database. Phones keep the `listings` table untouched; parts get their own
-- table because every phone column (PTA, IMEI, battery, phone condition grades) is wrong for a
-- GPU, and the phone triggers/moderation must not change. Rules mirror lib/domain/part-listing.ts.
-- Accessories cannot be listed: they are not a category, and the app blocks accessory names.

create type part_category  as enum ('gpu','cpu','ram','ssd','motherboard','psu','monitor');
create type part_condition as enum ('new_sealed','open_box','used_like_new','used_good','used_fair');

create table public.part_listings (
  id uuid primary key default gen_random_uuid(),
  short_id text unique not null,
  slug text not null,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid references public.shops(id) on delete set null,
  status listing_status not null default 'draft',

  category part_category not null,
  brand text not null check (char_length(trim(brand)) between 1 and 40),
  model text not null check (char_length(trim(model)) between 1 and 80),
  title text not null check (char_length(title) between 1 and 140),   -- generated server-side
  description text check (char_length(description) <= 2000),
  condition part_condition not null,

  -- Per-category answers. Each is required for its categories and must be empty for the rest.
  used_for_mining boolean,                                             -- gpu, psu
  warranty_months_left smallint check (warranty_months_left between 0 and 120), -- gpu, psu
  capacity_gb int,                                                     -- ram, ssd
  screen_size_in numeric(3,1) check (screen_size_in between 10 and 65), -- monitor
  has_dead_pixels boolean,                                             -- monitor

  price_pkr int not null check (price_pkr between 1000 and 2000000),
  is_negotiable boolean not null default true,
  city_id smallint references public.cities(id),
  area_id int references public.areas(id),
  contact_chat boolean not null default true,
  contact_whatsapp boolean not null default true,
  contact_call boolean not null default false,

  cover_image_path text,
  image_count smallint not null default 0,
  view_count int not null default 0,
  favorite_count int not null default 0,
  contact_count int not null default 0,
  is_featured boolean not null default false,
  featured_until timestamptz,
  published_at timestamptz,
  expires_at timestamptz,
  sold_at timestamptz,
  sold_via sold_via,
  buyer_id uuid references public.profiles(id),
  moderation_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint part_mining_answer check ((category in ('gpu','psu')) = (used_for_mining is not null)),
  constraint part_warranty_answer check ((category in ('gpu','psu')) = (warranty_months_left is not null)),
  constraint part_capacity_answer check (
    (category in ('ram','ssd')) = (capacity_gb is not null) and
    (category <> 'ram' or capacity_gb between 2 and 512) and
    (category <> 'ssd' or capacity_gb between 64 and 32768)
  ),
  constraint part_monitor_answers check (
    (category = 'monitor') = (screen_size_in is not null) and
    (category = 'monitor') = (has_dead_pixels is not null)
  ),
  constraint part_sealed_never_mined check (condition <> 'new_sealed' or used_for_mining is not true)
);
create index part_listings_active_recent on public.part_listings (published_at desc) where status = 'active';
create index part_listings_filters on public.part_listings (category, condition, city_id) where status = 'active';
create index part_listings_price on public.part_listings (price_pkr) where status = 'active';
create index part_listings_seller on public.part_listings (seller_id, status);

create table public.part_listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.part_listings(id) on delete cascade,
  storage_path text not null,
  width int, height int,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);
create index part_listing_images_listing on public.part_listing_images (listing_id, sort_order);

create trigger set_updated_at before update on public.part_listings
  for each row execute function public.set_updated_at();

-- RLS: deny by default. Nothing is granted unless named below.
alter table public.part_listings enable row level security;
alter table public.part_listing_images enable row level security;
revoke all on public.part_listings, public.part_listing_images from public, anon, authenticated;

-- Public reads: active/sold rows (and the owner's own rows). Moderation notes stay private.
grant select (
  id, short_id, slug, seller_id, shop_id, status, category, brand, model, title, description,
  condition, used_for_mining, warranty_months_left, capacity_gb, screen_size_in, has_dead_pixels,
  price_pkr, is_negotiable, city_id, area_id, contact_chat, contact_whatsapp, contact_call,
  cover_image_path, image_count, view_count, favorite_count, contact_count, is_featured,
  featured_until, published_at, expires_at, sold_at, created_at, updated_at
) on public.part_listings to anon, authenticated;
create policy part_listings_read_public_or_owner on public.part_listings for select to anon, authenticated
  using (status in ('active', 'sold') or seller_id = (select auth.uid()));

-- Sellers set only listing fields; counters, featuring, publication and moderation stay server-owned.
grant insert (seller_id, shop_id, short_id, slug, status, category, brand, model, title,
  description, condition, used_for_mining, warranty_months_left, capacity_gb, screen_size_in,
  has_dead_pixels, price_pkr, is_negotiable, city_id, area_id, contact_chat, contact_whatsapp,
  contact_call) on public.part_listings to authenticated;
grant update (shop_id, slug, status, category, brand, model, title, description, condition,
  used_for_mining, warranty_months_left, capacity_gb, screen_size_in, has_dead_pixels, price_pkr,
  is_negotiable, city_id, area_id, contact_chat, contact_whatsapp, contact_call)
  on public.part_listings to authenticated;
create policy part_listings_insert_own on public.part_listings for insert to authenticated
  with check (
    seller_id = (select auth.uid()) and status in ('draft', 'pending_review') and
    (shop_id is null or exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())))
  );
create policy part_listings_update_own on public.part_listings for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (
    seller_id = (select auth.uid()) and
    (shop_id is null or exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())))
  );

-- Same rule as phone listings: after leaving draft, content changes and status jumps need moderation.
create function public.check_owner_part_listing_transition() returns trigger
language plpgsql set search_path = pg_catalog, public as $$
begin
  if current_user = 'authenticated' and old.status <> 'draft' and
    (to_jsonb(new) - 'status' - 'updated_at') is distinct from (to_jsonb(old) - 'status' - 'updated_at') then
    raise exception 'Published or submitted listing changes require moderation' using errcode = '42501';
  end if;
  if current_user = 'authenticated' and new.status is distinct from old.status and not (
    (old.status = 'draft' and new.status = 'pending_review') or
    (old.status = 'active' and new.status = 'sold')
  ) then
    raise exception 'Listing status transition requires moderation' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger part_listings_owner_transition before update on public.part_listings
  for each row execute function public.check_owner_part_listing_transition();

-- Moderators change status through an audited function (role read from profiles, never the JWT).
create function public.moderate_part_listing(p_listing_id uuid, p_status public.listing_status, p_note text)
returns void language plpgsql security definer set search_path = pg_catalog, public as $$
declare actor uuid := auth.uid(); old_row public.part_listings%rowtype;
begin
  if actor is null or not exists (
    select 1 from public.profiles p where p.id = actor and p.role in ('moderator', 'admin', 'super_admin') and p.is_suspended is not true
  ) then raise exception 'Moderator access required' using errcode = '42501'; end if;
  if p_note is not null and char_length(p_note) > 2000 then
    raise exception 'Moderation note too long' using errcode = '22001';
  end if;
  select * into old_row from public.part_listings where id = p_listing_id for update;
  if not found then raise exception 'Listing not found' using errcode = 'P0002'; end if;
  update public.part_listings set status = p_status, moderation_note = p_note,
    published_at = case when p_status = 'active' then coalesce(published_at, now()) else published_at end
    where id = p_listing_id;
  insert into public.audit_log (actor_id, action, target_type, target_id, before, after)
    values (actor, 'part_listing.status', 'part_listing', p_listing_id::text,
            jsonb_build_object('status', old_row.status), jsonb_build_object('status', p_status));
end $$;
revoke all on function public.moderate_part_listing(uuid, public.listing_status, text) from public;
grant execute on function public.moderate_part_listing(uuid, public.listing_status, text) to authenticated;

-- Images: readable when the listing is readable; owners change them only while the listing is a draft.
grant select (id, listing_id, storage_path, width, height, sort_order, created_at)
  on public.part_listing_images to anon, authenticated;
grant insert (listing_id, storage_path, width, height, sort_order),
  update (sort_order), delete on public.part_listing_images to authenticated;
create policy part_listing_images_read_visible on public.part_listing_images for select to anon, authenticated
  using (exists (select 1 from public.part_listings l where l.id = listing_id));
create policy part_listing_images_insert_owner on public.part_listing_images for insert to authenticated
  with check (
    position('/' in storage_path) > 0 and split_part(storage_path, '/', 1) = (select auth.uid())::text
    and exists (select 1 from public.part_listings l where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'draft')
  );
create policy part_listing_images_update_owner on public.part_listing_images for update to authenticated
  using (exists (select 1 from public.part_listings l where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'draft'))
  with check (exists (select 1 from public.part_listings l where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'draft'));
create policy part_listing_images_delete_owner on public.part_listing_images for delete to authenticated
  using (exists (select 1 from public.part_listings l where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'draft'));

-- Part photos share the listing-images bucket (<user UUID>/<file>). A photo used by a submitted
-- or published part listing must not be replaced either; phone rules are unchanged.
create or replace function public.can_mutate_listing_image(p_path text) returns boolean
language sql stable security definer set search_path = pg_catalog, public as $$
  select auth.uid() is not null
    and position('/' in p_path) > 0
    and split_part(p_path, '/', 1) = auth.uid()::text
    and not exists (
      select 1 from public.listing_images i join public.listings l on l.id = i.listing_id
      where i.storage_path = p_path and l.status <> 'draft'
    )
    and not exists (
      select 1 from public.listings l where l.cover_image_path = p_path and l.status <> 'draft'
    )
    and not exists (
      select 1 from public.part_listing_images i join public.part_listings l on l.id = i.listing_id
      where i.storage_path = p_path and l.status <> 'draft'
    )
    and not exists (
      select 1 from public.part_listings l where l.cover_image_path = p_path and l.status <> 'draft'
    );
$$;
