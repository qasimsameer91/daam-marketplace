-- Members now sign in with Google or email (free); a verified phone is only needed to post.
--
-- A signed-in member confirms a Pakistani mobile in the sell wizard with Supabase's phone_change
-- flow (`updateUser({ phone })` + `verifyOtp({ type: 'phone_change' })`). When Auth confirms it,
-- it writes auth.users.phone and phone_confirmed_at, so the trigger from
-- 20261226120000_profile_on_phone_signup.sql already fires (after insert or update of phone,
-- phone_confirmed_at). This migration replaces its function so the new profile also copies the
-- name and city the member saved at onboarding (raw_user_meta_data ->> 'daam_name' /
-- 'daam_city_id'), instead of starting with an empty name.
--
-- Rules kept from 20261226120000: only a confirmed Pakistani mobile (+923XXXXXXXXX) makes a
-- profile; a changed confirmed number is synced; role, verification and suspension keep their
-- defaults; the trigger never blocks sign-in. The metadata is member-editable, so it only fills
-- display_name (trimmed, control characters and <> dropped, max 40) and city_id (must exist in
-- cities) on INSERT; an existing profile's name and city are never overwritten from it.
--
-- Apply after 20261226120000. Safe to re-run (create or replace / drop trigger if exists).

create or replace function public.handle_auth_phone_confirmed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  e164 text;
  meta_name text;
  meta_city smallint;
begin
  if new.phone is null or new.phone = '' or new.phone_confirmed_at is null then
    return new;
  end if;

  -- auth.users.phone is stored without the leading '+'.
  e164 := case when left(new.phone, 1) = '+' then new.phone else '+' || new.phone end;
  if e164 !~ '^\+923[0-9]{9}$' then
    return new;
  end if;

  meta_name := left(
    btrim(regexp_replace(
      regexp_replace(coalesce(new.raw_user_meta_data ->> 'daam_name', ''), '[[:cntrl:]<>]', '', 'g'),
      '\s+', ' ', 'g')),
    40);

  meta_city := null;
  if coalesce(new.raw_user_meta_data ->> 'daam_city_id', '') ~ '^[0-9]{1,5}$' then
    select c.id into meta_city
    from public.cities c
    where c.id = (new.raw_user_meta_data ->> 'daam_city_id')::int
      and (new.raw_user_meta_data ->> 'daam_city_id')::int <= 32767;
  end if;

  insert into public.profiles (id, display_name, city_id, phone_e164, phone_verified_at)
  values (new.id, coalesce(meta_name, ''), meta_city, e164, new.phone_confirmed_at)
  on conflict (id) do update
    set phone_e164 = excluded.phone_e164,
        phone_verified_at = excluded.phone_verified_at
    where public.profiles.phone_e164 is distinct from excluded.phone_e164
       or public.profiles.phone_verified_at is null;

  return new;
exception
  -- Another profile already holds this number (should not happen: auth.users.phone is unique).
  -- Never block the sign-in itself; the app shows "account setup isn't finished" instead.
  when unique_violation then
    return new;
end;
$$;

revoke all on function public.handle_auth_phone_confirmed() from public, anon, authenticated;

drop trigger if exists on_auth_phone_confirmed on auth.users;
create trigger on_auth_phone_confirmed
  after insert or update of phone, phone_confirmed_at on auth.users
  for each row execute function public.handle_auth_phone_confirmed();
