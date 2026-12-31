-- Transactional policy tests for the proposed PC part listings (20261230120000_part_listings.sql).
-- Requires seeded cities and local Supabase auth/storage. Fixtures roll back.
begin;
insert into auth.users (id) values
  ('70000000-0000-0000-0000-000000000001'),
  ('70000000-0000-0000-0000-000000000002'),
  ('70000000-0000-0000-0000-000000000003');
insert into public.profiles (id, display_name, phone_e164, role) values
  ('70000000-0000-0000-0000-000000000001', 'Part seller', 'part-seller', 'user'),
  ('70000000-0000-0000-0000-000000000002', 'Part other', 'part-other', 'user'),
  ('70000000-0000-0000-0000-000000000003', 'Part moderator', 'part-moderator', 'moderator')
  -- Since 20261231120000 the auth.users insert above already made a bare profile.
  on conflict (id) do update set display_name = excluded.display_name, phone_e164 = excluded.phone_e164, role = excluded.role;
insert into public.part_listings (id, short_id, slug, seller_id, status, category, brand, model, title,
    condition, used_for_mining, warranty_months_left, price_pkr, moderation_note) values
  ('80000000-0000-0000-0000-000000000001', 'part0001', 'part-active', '70000000-0000-0000-0000-000000000001',
    'active', 'gpu', 'MSI', 'RTX 3060', 'MSI RTX 3060', 'used_good', false, 0, 68000, 'private note'),
  ('80000000-0000-0000-0000-000000000002', 'part0002', 'part-draft', '70000000-0000-0000-0000-000000000001',
    'draft', 'gpu', 'MSI', 'RTX 3070', 'MSI RTX 3070', 'used_good', false, 3, 90000, null),
  ('80000000-0000-0000-0000-000000000003', 'part0003', 'part-review', '70000000-0000-0000-0000-000000000001',
    'pending_review', 'cpu', 'AMD', 'Ryzen 5 5600X', 'AMD Ryzen 5 5600X', 'used_like_new', null, null, 32000, null);
insert into public.part_listing_images (listing_id, storage_path) values
  ('80000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000001/part-locked.webp');

-- Table rules (as the table owner, so RLS is not involved).
do $$ begin
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, price_pkr)
      values ('partbad1', 'x', '70000000-0000-0000-0000-000000000001', 'gpu', 'MSI', 'RTX', 'MSI RTX', 'used_good', 5000);
    raise exception 'GPU accepted without mining and warranty answers';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, used_for_mining, warranty_months_left, price_pkr)
      values ('partbad2', 'x', '70000000-0000-0000-0000-000000000001', 'gpu', 'MSI', 'RTX', 'MSI RTX', 'new_sealed', true, 36, 5000);
    raise exception 'Sealed GPU accepted as mined';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, price_pkr)
      values ('partbad3', 'x', '70000000-0000-0000-0000-000000000001', 'ram', 'Kingston', 'Fury', 'Kingston Fury', 'used_good', 5000);
    raise exception 'RAM accepted without capacity';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, capacity_gb, price_pkr)
      values ('partbad4', 'x', '70000000-0000-0000-0000-000000000001', 'cpu', 'AMD', 'Ryzen', 'AMD Ryzen', 'used_good', 16, 5000);
    raise exception 'CPU accepted with a RAM-only answer';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, screen_size_in, price_pkr)
      values ('partbad5', 'x', '70000000-0000-0000-0000-000000000001', 'monitor', 'LG', '27GP850', 'LG 27GP850', 'used_good', 27, 5000);
    raise exception 'Monitor accepted without the dead pixel answer';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, price_pkr)
      values ('partbad6', 'x', '70000000-0000-0000-0000-000000000001', 'cpu', 'AMD', 'Ryzen', 'AMD Ryzen', 'used_good', 500);
    raise exception 'Price below the limit accepted';
  exception when check_violation then null; end;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, price_pkr)
      values ('partbad7', 'x', '70000000-0000-0000-0000-000000000001', 'earbuds', 'Samsung', 'Buds', 'Samsung Buds', 'used_good', 5000);
    raise exception 'Accessory category accepted';
  exception when invalid_text_representation then null; end;
end $$;

-- Anonymous visitors: read active/sold only, never moderation notes, never write.
set local role anon;
do $$ begin
  if (select count(*) from public.part_listings where id::text like '80000000-%') <> 1 then
    raise exception 'Anonymous visitor saw a draft or submitted part listing';
  end if;
  if has_column_privilege(current_user, 'public.part_listings', 'moderation_note', 'SELECT')
     or has_table_privilege(current_user, 'public.part_listings', 'INSERT')
     or has_table_privilege(current_user, 'public.part_listing_images', 'INSERT') then
    raise exception 'Anonymous visitor has a protected part listing capability';
  end if;
  if (select count(*) from public.part_listing_images where listing_id = '80000000-0000-0000-0000-000000000001') <> 1 then
    raise exception 'Anonymous visitor cannot see photos of an active part listing';
  end if;
end $$;
reset role;

-- Another member: no access to someone else's drafts or rows.
set local role authenticated;
select set_config('request.jwt.claim.sub', '70000000-0000-0000-0000-000000000002', true);
do $$
declare affected int;
begin
  if exists (select 1 from public.part_listings where id = '80000000-0000-0000-0000-000000000002') then
    raise exception 'Member read another seller''s draft';
  end if;
  update public.part_listings set price_pkr = 1000 where id = '80000000-0000-0000-0000-000000000001';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Member edited another seller''s part listing'; end if;
  begin
    insert into public.part_listings (short_id, slug, seller_id, category, brand, model, title, condition, price_pkr)
      values ('partfrg1', 'x', '70000000-0000-0000-0000-000000000001', 'cpu', 'AMD', 'Ryzen', 'AMD Ryzen', 'used_good', 5000);
    raise exception 'Member created a part listing as another seller';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.part_listing_images (listing_id, storage_path)
      values ('80000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000002/x.webp');
    raise exception 'Member added a photo to another seller''s part listing';
  exception when insufficient_privilege then null; end;
  begin
    perform public.moderate_part_listing('80000000-0000-0000-0000-000000000003', 'active', null);
    raise exception 'Member moderated a part listing';
  exception when insufficient_privilege then null; end;
end $$;

-- The seller: own drafts, submit for review, no self-publishing, no protected columns.
select set_config('request.jwt.claim.sub', '70000000-0000-0000-0000-000000000001', true);
do $$
declare affected int;
begin
  if (select count(*) from public.part_listings where seller_id = auth.uid()) <> 3 then
    raise exception 'Seller cannot read own part listings';
  end if;
  if has_column_privilege(current_user, 'public.part_listings', 'is_featured', 'UPDATE')
     or has_column_privilege(current_user, 'public.part_listings', 'published_at', 'INSERT')
     or has_column_privilege(current_user, 'public.part_listings', 'view_count', 'UPDATE')
     or has_column_privilege(current_user, 'public.part_listings', 'moderation_note', 'UPDATE') then
    raise exception 'Seller can change a server-owned part listing column';
  end if;
  insert into public.part_listings (short_id, slug, seller_id, status, category, brand, model, title, condition, capacity_gb, price_pkr)
    values ('partown1', 'ram', auth.uid(), 'draft', 'ram', 'Kingston', 'Fury Beast', 'Kingston Fury Beast', 'used_good', 16, 9500);
  begin
    insert into public.part_listings (short_id, slug, seller_id, status, category, brand, model, title, condition, price_pkr)
      values ('partown2', 'x', auth.uid(), 'active', 'cpu', 'AMD', 'Ryzen', 'AMD Ryzen', 'used_good', 5000);
    raise exception 'Seller published a part listing without moderation';
  exception when insufficient_privilege then null; end;
  update public.part_listings set price_pkr = 88000 where id = '80000000-0000-0000-0000-000000000002';
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Seller could not edit own draft'; end if;
  insert into public.part_listing_images (listing_id, storage_path)
    values ('80000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000001/draft.webp');
  update public.part_listings set status = 'pending_review' where id = '80000000-0000-0000-0000-000000000002';
  begin
    update public.part_listings set price_pkr = 1000 where id = '80000000-0000-0000-0000-000000000003';
    raise exception 'Seller changed a submitted part listing';
  exception when insufficient_privilege then null; end;
  begin
    update public.part_listings set status = 'active' where id = '80000000-0000-0000-0000-000000000003';
    raise exception 'Seller approved own part listing';
  exception when insufficient_privilege then null; end;
  update public.part_listings set status = 'sold' where id = '80000000-0000-0000-0000-000000000001';
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Seller could not mark own part listing sold'; end if;
  delete from public.part_listing_images where listing_id = '80000000-0000-0000-0000-000000000001';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Seller removed a photo from a published part listing'; end if;
  if public.can_mutate_listing_image('70000000-0000-0000-0000-000000000001/part-locked.webp') then
    raise exception 'Published part listing photo can be replaced in storage';
  end if;
  if not public.can_mutate_listing_image('70000000-0000-0000-0000-000000000001/fresh.webp') then
    raise exception 'Seller cannot upload a new photo';
  end if;
end $$;

-- A moderator approves through the audited function.
select set_config('request.jwt.claim.sub', '70000000-0000-0000-0000-000000000003', true);
do $$ begin
  perform public.moderate_part_listing('80000000-0000-0000-0000-000000000003', 'active', 'ok');
end $$;
reset role;
do $$ begin
  if not exists (select 1 from public.part_listings where id = '80000000-0000-0000-0000-000000000003'
                 and status = 'active' and published_at is not null) then
    raise exception 'Moderator approval did not publish the part listing';
  end if;
  if not exists (select 1 from public.audit_log where action = 'part_listing.status'
                 and target_id = '80000000-0000-0000-0000-000000000003') then
    raise exception 'Part listing moderation was not audited';
  end if;
end $$;
rollback;
