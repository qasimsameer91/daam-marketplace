-- Profile from a member's onboarding metadata when they verify a phone before posting
-- (migration 20261226130000, on top of 20261226120000). Fixtures roll back.
begin;

-- A Google / email member: a profile from sign-up (20261231120000), name from onboarding
-- metadata, no phone.
insert into auth.users (id, email, raw_user_meta_data)
values ('51000000-0000-0000-0000-000000000001', 'member@example.test',
        jsonb_build_object('daam_name', '  Ayesha   K  ', 'daam_city_id', (select min(id) from public.cities)::text,
                           'full_name', 'Google Name'));
do $$ begin
  if not exists (select 1 from public.profiles where id = '51000000-0000-0000-0000-000000000001'
                 and phone_e164 is null and display_name = 'Ayesha K') then
    raise exception 'No phone-less profile (with the onboarding name) for an email-only member';
  end if;
end $$;

-- phone_change requested but not confirmed yet: still no phone on the profile.
update auth.users set phone_change = '923001112233' where id = '51000000-0000-0000-0000-000000000001';
do $$ begin
  if exists (select 1 from public.profiles where id = '51000000-0000-0000-0000-000000000001'
             and phone_e164 is not null) then
    raise exception 'Phone copied before it was confirmed';
  end if;
end $$;

-- Auth confirms the phone (what verifyOtp type phone_change does): profile with name + city.
update auth.users set phone = '923001112233', phone_change = '', phone_confirmed_at = now()
  where id = '51000000-0000-0000-0000-000000000001';
do $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = '51000000-0000-0000-0000-000000000001';
  if p.id is null then raise exception 'No profile after phone_change confirmation'; end if;
  if p.phone_e164 <> '+923001112233' then raise exception 'Wrong phone_e164: %', p.phone_e164; end if;
  if p.display_name <> 'Ayesha K' then raise exception 'Name not copied/cleaned: %', p.display_name; end if;
  if p.city_id is distinct from (select min(id) from public.cities) then
    raise exception 'City not copied: %', p.city_id;
  end if;
  if p.role <> 'user' or p.phone_verified_at is null then raise exception 'Unexpected defaults'; end if;
end $$;

-- Later metadata edits never overwrite the profile through the trigger.
update auth.users
  set raw_user_meta_data = raw_user_meta_data || '{"daam_name": "Someone Else"}'::jsonb,
      phone_confirmed_at = now()
  where id = '51000000-0000-0000-0000-000000000001';
do $$ begin
  if (select display_name from public.profiles where id = '51000000-0000-0000-0000-000000000001') <> 'Ayesha K' then
    raise exception 'Existing profile name overwritten from metadata';
  end if;
end $$;

-- Bad metadata (unknown city, markup in the name) never blocks the profile.
insert into auth.users (id, email, raw_user_meta_data)
values ('51000000-0000-0000-0000-000000000002', 'm2@example.test',
        '{"daam_name": "<b>Bilal</b>", "daam_city_id": "99999"}'::jsonb);
update auth.users set phone = '923331112233', phone_confirmed_at = now()
  where id = '51000000-0000-0000-0000-000000000002';
do $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = '51000000-0000-0000-0000-000000000002';
  if p.id is null then raise exception 'No profile for member with odd metadata'; end if;
  if p.display_name <> 'bBilal/b' or p.city_id is not null then
    raise exception 'Metadata not sanitised: % / %', p.display_name, p.city_id;
  end if;
end $$;

rollback;
