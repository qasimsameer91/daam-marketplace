-- Real phone sign-in: create the member's profile when Supabase Auth confirms their phone.
--
-- profiles.phone_e164 and display_name are NOT NULL, and members can't insert profiles
-- themselves (no insert grant), so the row is made here, by a security-definer trigger on
-- auth.users. It fires on the first verified phone sign-in (phone_confirmed_at set) and keeps the
-- profile's phone in step if Auth later confirms a new number. Accounts without a confirmed
-- Pakistani mobile (e.g. the email-only admin account) get no profile.
--
-- display_name starts empty; the app's onboarding step (name + city) fills it in through the
-- existing column grant (profiles_update_own). Role, verification and suspension keep their
-- defaults and stay out of members' reach.

create or replace function public.handle_auth_phone_confirmed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  e164 text;
begin
  if new.phone is null or new.phone = '' or new.phone_confirmed_at is null then
    return new;
  end if;

  -- auth.users.phone is stored without the leading '+'.
  e164 := case when left(new.phone, 1) = '+' then new.phone else '+' || new.phone end;
  if e164 !~ '^\+923[0-9]{9}$' then
    return new;
  end if;

  insert into public.profiles (id, display_name, phone_e164, phone_verified_at)
  values (new.id, '', e164, new.phone_confirmed_at)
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

-- Members who confirmed a phone before this migration ran.
insert into public.profiles (id, display_name, phone_e164, phone_verified_at)
select u.id, '',
       case when left(u.phone, 1) = '+' then u.phone else '+' || u.phone end,
       u.phone_confirmed_at
from auth.users u
where u.phone is not null and u.phone <> '' and u.phone_confirmed_at is not null
  and (case when left(u.phone, 1) = '+' then u.phone else '+' || u.phone end) ~ '^\+923[0-9]{9}$'
  and not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;
