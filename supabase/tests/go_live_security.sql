-- Go-live migrations 20261231120000 (profiles without phone) and 20261231122000 (admin review
-- actions). Fixtures roll back.
begin;

-- Sign-up makes a bare profile: no phone, role user, onboarding name/city only.
insert into auth.users (id, email, raw_user_meta_data) values
  ('61000000-0000-0000-0000-000000000001', 'seller@example.test',
   jsonb_build_object('daam_name', ' Seller  One ', 'full_name', 'Google Full Name',
                      'daam_city_id', (select min(id) from public.cities)::text)),
  ('61000000-0000-0000-0000-000000000002', 'buyer@example.test', '{"full_name": "Real Name"}'::jsonb);
do $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = '61000000-0000-0000-0000-000000000001';
  if p.id is null or p.phone_e164 is not null or p.phone_verified_at is not null or p.role <> 'user'
     or p.display_name <> 'Seller One' or p.city_id is distinct from (select min(id) from public.cities) then
    raise exception 'Unexpected sign-up profile: % / % / %', p.display_name, p.role, p.phone_e164;
  end if;
  -- Google's own name is never copied into a public display name.
  if (select display_name from public.profiles where id = '61000000-0000-0000-0000-000000000002') <> '' then
    raise exception 'Provider name copied into display_name';
  end if;
end $$;

-- The admin flag (service-role only) makes the account an admin, at sign-up or later.
insert into auth.users (id, email, raw_app_meta_data) values
  ('61000000-0000-0000-0000-000000000003', 'admin@example.test', '{"daam_admin": true}'::jsonb),
  ('61000000-0000-0000-0000-000000000004', 'later@example.test', '{}'::jsonb);
update auth.users set raw_app_meta_data = '{"provider": "email", "daam_admin": true}'::jsonb
  where id = '61000000-0000-0000-0000-000000000004';
do $$ begin
  if (select role from public.profiles where id = '61000000-0000-0000-0000-000000000003') <> 'admin'
     or (select role from public.profiles where id = '61000000-0000-0000-0000-000000000004') <> 'admin' then
    raise exception 'daam_admin flag did not grant the admin role';
  end if;
end $$;
-- Removing the flag never demotes automatically; user metadata never promotes.
update auth.users set raw_user_meta_data = '{"daam_admin": true}'::jsonb
  where id = '61000000-0000-0000-0000-000000000002';
do $$ begin
  if (select role from public.profiles where id = '61000000-0000-0000-0000-000000000002') <> 'user' then
    raise exception 'user_metadata promoted a member';
  end if;
end $$;

-- Trigger functions are not callable; members can't write role, phone or suspension.
do $$ begin
  if has_function_privilege('authenticated', 'public.handle_auth_user_created()', 'EXECUTE')
     or has_function_privilege('anon', 'public.handle_auth_admin_flag()', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.clean_member_name(text)', 'EXECUTE') then
    raise exception 'Trigger helper callable by a client role';
  end if;
  if has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE')
     or has_column_privilege('authenticated', 'public.profiles', 'phone_e164', 'UPDATE')
     or has_column_privilege('authenticated', 'public.profiles', 'phone_verified_at', 'UPDATE')
     or has_column_privilege('authenticated', 'public.profiles', 'is_suspended', 'UPDATE')
     or has_table_privilege('authenticated', 'public.profiles', 'INSERT') then
    raise exception 'Members can write protected profile columns';
  end if;
  if has_function_privilege('anon', 'public.review_listing(uuid, text, text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.set_member_suspended(uuid, boolean, text)', 'EXECUTE')
     or not has_function_privilege('anon', 'public.posting_rules()', 'EXECUTE') then
    raise exception 'Admin action / posting rule privileges are wrong';
  end if;
end $$;

-- posting_rules(): missing row → phone required (old rule); the admin's switch turns it off.
delete from public.app_settings where key = 'phone_required_to_post';
set local role anon;
do $$ begin
  if not (select phone_required from public.posting_rules()) then
    raise exception 'Missing setting must keep the phone rule on';
  end if;
  begin
    perform 1 from public.app_settings;
    raise exception 'Anonymous visitor can read app_settings';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000001', true);
do $$ begin
  -- A member can't change settings (admin_manage policy).
  insert into public.app_settings (key, value) values ('phone_required_to_post', 'false'::jsonb);
  raise exception 'Member wrote app_settings';
exception when insufficient_privilege then null;
end $$;
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000003', true);
insert into public.app_settings (key, value) values ('phone_required_to_post', 'false'::jsonb);
reset role;
do $$ begin
  if (select phone_required from public.posting_rules()) then
    raise exception 'Admin switch did not turn the phone rule off';
  end if;
  if not exists (select 1 from public.audit_log where target_type = 'app_settings'
                 and target_id = 'phone_required_to_post'
                 and actor_id = '61000000-0000-0000-0000-000000000003') then
    raise exception 'Settings change was not audited with the admin as actor';
  end if;
end $$;

-- A phone-less member can now own a listing (FK to profiles) and it waits for review.
insert into public.listings (id, short_id, slug, seller_id, title, price_pkr, condition, status) values
  ('62000000-0000-0000-0000-000000000001', 'golive01', 'gl-pending', '61000000-0000-0000-0000-000000000001', 'GL pending', 50000, 'used', 'pending_review'),
  ('62000000-0000-0000-0000-000000000002', 'golive02', 'gl-pending2', '61000000-0000-0000-0000-000000000001', 'GL pending 2', 50000, 'used', 'pending_review'),
  ('62000000-0000-0000-0000-000000000003', 'golive03', 'gl-draft', '61000000-0000-0000-0000-000000000001', 'GL draft', 50000, 'used', 'draft');

-- Anonymous visitors don't see pending listings.
set local role anon;
do $$ begin
  if exists (select 1 from public.listings where id = '62000000-0000-0000-0000-000000000001') then
    raise exception 'Pending listing is public';
  end if;
end $$;
reset role;

-- review_listing: members are refused.
set local role authenticated;
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000002', true);
do $$ begin
  begin
    perform public.review_listing('62000000-0000-0000-0000-000000000001', 'approve', null);
    raise exception 'Member approved a listing';
  exception when insufficient_privilege then null; end;
  begin
    perform public.set_member_suspended('61000000-0000-0000-0000-000000000001', true, 'spam');
    raise exception 'Member suspended someone';
  exception when insufficient_privilege then null; end;
  -- A member only reads their own profile row.
  if (select count(*) from public.profiles) <> 1 then
    raise exception 'Member can read other profiles';
  end if;
end $$;

-- Admin approves one, rejects the other (reason needed), can't touch a draft.
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000003', true);
do $$
declare result public.listing_status;
begin
  result := public.review_listing('62000000-0000-0000-0000-000000000001', 'approve', null);
  if result <> 'active' then raise exception 'Approve returned %', result; end if;
  begin
    perform public.review_listing('62000000-0000-0000-0000-000000000002', 'reject', '  ');
    raise exception 'Rejected without a reason';
  exception when invalid_parameter_value then null; end;
  result := public.review_listing('62000000-0000-0000-0000-000000000002', 'reject', 'Photos are not of this phone');
  if result <> 'rejected' then raise exception 'Reject returned %', result; end if;
  begin
    perform public.review_listing('62000000-0000-0000-0000-000000000003', 'approve', null);
    raise exception 'Approved a draft';
  exception when object_not_in_prerequisite_state then null; end;
  begin
    perform public.review_listing('62000000-0000-0000-0000-000000000001', 'approve', null);
    raise exception 'Approved twice';
  exception when object_not_in_prerequisite_state then null; end;
  if (select count(*) from public.profiles) < 4 then
    raise exception 'Admin cannot list members';
  end if;
end $$;
reset role;
do $$
declare l public.listings;
begin
  select * into l from public.listings where id = '62000000-0000-0000-0000-000000000001';
  if l.status <> 'active' or l.published_at is null or l.expires_at is null
     or l.expires_at < l.published_at + interval '29 days' then
    raise exception 'Approved listing has no publish/expiry dates';
  end if;
  if (select moderation_note from public.listings where id = '62000000-0000-0000-0000-000000000002')
     <> 'Photos are not of this phone' then
    raise exception 'Rejection note not stored';
  end if;
  if (select count(*) from public.audit_log where target_type = 'listing'
      and actor_id = '61000000-0000-0000-0000-000000000003'
      and target_id in ('62000000-0000-0000-0000-000000000001', '62000000-0000-0000-0000-000000000002')) <> 2 then
    raise exception 'Review actions were not audited';
  end if;
end $$;

-- Anonymous visitors now see the approved listing.
set local role anon;
do $$ begin
  if not exists (select 1 from public.listings where id = '62000000-0000-0000-0000-000000000001') then
    raise exception 'Approved listing is not public';
  end if;
  if exists (select 1 from public.listings where id = '62000000-0000-0000-0000-000000000002') then
    raise exception 'Rejected listing is public';
  end if;
end $$;
reset role;

-- Suspension: admin only, needs a reason, never self or another admin; audited.
set local role authenticated;
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000003', true);
do $$ begin
  begin
    perform public.set_member_suspended('61000000-0000-0000-0000-000000000001', true, null);
    raise exception 'Suspended without a reason';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.set_member_suspended('61000000-0000-0000-0000-000000000003', true, 'x');
    raise exception 'Admin suspended self';
  exception when insufficient_privilege then null; end;
  begin
    perform public.set_member_suspended('61000000-0000-0000-0000-000000000004', true, 'x');
    raise exception 'Admin suspended another admin';
  exception when insufficient_privilege then null; end;
  perform public.set_member_suspended('61000000-0000-0000-0000-000000000001', true, 'Scam reports');
end $$;
reset role;
do $$ begin
  if not (select is_suspended from public.profiles where id = '61000000-0000-0000-0000-000000000001')
     or exists (select 1 from public.public_profiles where id = '61000000-0000-0000-0000-000000000001')
     or not exists (select 1 from public.audit_log where action = 'user.suspend'
                    and target_id = '61000000-0000-0000-0000-000000000001') then
    raise exception 'Suspension not applied, still public, or not audited';
  end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub', '61000000-0000-0000-0000-000000000003', true);
select public.set_member_suspended('61000000-0000-0000-0000-000000000001', false, null);
reset role;
do $$ begin
  if (select is_suspended from public.profiles where id = '61000000-0000-0000-0000-000000000001')
     or (select suspended_reason from public.profiles where id = '61000000-0000-0000-0000-000000000001') is not null then
    raise exception 'Unsuspend did not clear the suspension';
  end if;
end $$;

rollback;
