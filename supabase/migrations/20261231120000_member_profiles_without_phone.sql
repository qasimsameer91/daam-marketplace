-- Go-live: every signed-in member gets a profile, with or without a verified phone.
--
-- Why: members sign in with Google or email, and there is no SMS provider yet, so nobody can
-- confirm a phone. Until now a `profiles` row only existed after a confirmed Pakistani mobile
-- (20261226120000 / 20261226130000), and every member feature references `profiles(id)`:
-- conversations (buyer/seller), messages, reports, favourites, listings, audit_log.actor_id.
-- Without a profile nobody could chat, report or post, and the admin account (email only) could
-- not pass `is_admin()` / `is_moderator()` or be recorded as the actor in `audit_log`.
--
-- What changes:
-- 1. `profiles.phone_e164` may be NULL. It stays UNIQUE (NULLs never collide). A phone is still
--    only written by Supabase Auth's confirmation (trigger from 20261226130000, unchanged), never
--    by the member (no grant on that column).
-- 2. A new auth.users AFTER INSERT trigger creates the profile at sign-up. Display name = the
--    name the member chose at onboarding (`daam_name` metadata, cleaned like 20261226130000),
--    else empty (the app falls back to the onboarding prompt). Google's own name is NOT copied:
--    a public display name is the member's choice. City from `daam_city_id` when it exists.
-- 3. Backfill: one profile for every existing auth user without one.
-- 4. Admin role: an account whose `app_metadata.daam_admin` is true (set only with the
--    service-role key, see lib/auth/admin-claim.ts; users can't edit app_metadata) gets
--    `profiles.role = 'admin'`, at backfill and whenever the flag is set later. Only ever
--    promotes; removing the flag does not demote (a role change is then made by hand).
-- 5. `app_settings.phone_required_to_post` (missing = true = the old rule). Posting still needs
--    a verified phone unless an admin switches this off in /admin/settings. The app reads it on
--    the server; `createListingCore` enforces it again before saving.
--
-- Contact numbers stay private: `public_profiles` never had phone columns and still doesn't.
-- Safe to re-run (if not exists / create or replace / on conflict).

alter table public.profiles alter column phone_e164 drop not null;

create or replace function public.clean_member_name(p_raw text)
returns text
language sql
immutable
set search_path = ''
as $$
  select left(
    btrim(regexp_replace(
      regexp_replace(coalesce(p_raw, ''), '[[:cntrl:]<>]', '', 'g'),
      '\s+', ' ', 'g')),
    40);
$$;
revoke all on function public.clean_member_name(text) from public, anon, authenticated;

create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta_city smallint;
  is_flagged_admin boolean;
begin
  meta_city := null;
  if coalesce(new.raw_user_meta_data ->> 'daam_city_id', '') ~ '^[0-9]{1,5}$' then
    select c.id into meta_city
    from public.cities c
    where c.id = (new.raw_user_meta_data ->> 'daam_city_id')::int
      and (new.raw_user_meta_data ->> 'daam_city_id')::int <= 32767;
  end if;

  is_flagged_admin := coalesce(new.raw_app_meta_data ->> 'daam_admin', '') = 'true';

  insert into public.profiles (id, display_name, city_id, role)
  values (
    new.id,
    public.clean_member_name(new.raw_user_meta_data ->> 'daam_name'),
    meta_city,
    case when is_flagged_admin then 'admin'::public.user_role else 'user'::public.user_role end
  )
  on conflict (id) do nothing;
  return new;
exception
  -- Never block a sign-up. The app reports "account setup isn't finished" if this ever fails.
  when others then
    return new;
end;
$$;
revoke all on function public.handle_auth_user_created() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user_created();

-- The one-time admin claim writes app_metadata after the account exists: promote then.
create or replace function public.handle_auth_admin_flag()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'daam_admin', '') = 'true'
     and coalesce(old.raw_app_meta_data ->> 'daam_admin', '') is distinct from 'true' then
    insert into public.profiles (id, display_name, role)
    values (new.id, public.clean_member_name(new.raw_user_meta_data ->> 'daam_name'), 'admin')
    on conflict (id) do update
      set role = 'admin'
      where public.profiles.role in ('user', 'support', 'moderator');
  end if;
  return new;
exception
  when others then
    return new;
end;
$$;
revoke all on function public.handle_auth_admin_flag() from public, anon, authenticated;

drop trigger if exists on_auth_admin_flag on auth.users;
create trigger on_auth_admin_flag
  after update of raw_app_meta_data on auth.users
  for each row execute function public.handle_auth_admin_flag();

-- Backfill existing accounts (production has one: the claimed admin).
insert into public.profiles (id, display_name, city_id, role)
select
  u.id,
  public.clean_member_name(u.raw_user_meta_data ->> 'daam_name'),
  (select c.id from public.cities c
     where coalesce(u.raw_user_meta_data ->> 'daam_city_id', '') ~ '^[0-9]{1,5}$'
       and c.id = (u.raw_user_meta_data ->> 'daam_city_id')::int
       and (u.raw_user_meta_data ->> 'daam_city_id')::int <= 32767),
  case when coalesce(u.raw_app_meta_data ->> 'daam_admin', '') = 'true'
       then 'admin'::public.user_role else 'user'::public.user_role end
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;

update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and coalesce(u.raw_app_meta_data ->> 'daam_admin', '') = 'true'
  and p.role in ('user', 'support', 'moderator');

-- The posting rule `phone_required_to_post` has no row yet: posting_rules() below treats a
-- missing row as true (the old rule). /admin/settings writes the row when an admin changes it
-- (admin_manage policy + audit trigger). supabase/seed.sql has it for local databases.

-- Members read their own posting rule through this function (app_settings itself is admin-only).
create or replace function public.posting_rules()
returns table (
  phone_required boolean,
  premoderation boolean,
  max_free_listings_individual int,
  allow_cpid_listings boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((select (s.value #>> '{}')::boolean from public.app_settings s
              where s.key = 'phone_required_to_post' and jsonb_typeof(s.value) = 'boolean'), true),
    coalesce((select (s.value #>> '{}')::boolean from public.app_settings s
              where s.key = 'premoderation_enabled' and jsonb_typeof(s.value) = 'boolean'), true),
    coalesce((select (s.value #>> '{}')::int from public.app_settings s
              where s.key = 'max_free_listings_individual' and jsonb_typeof(s.value) = 'number'), 3),
    coalesce((select (s.value #>> '{}')::boolean from public.app_settings s
              where s.key = 'allow_cpid_listings' and jsonb_typeof(s.value) = 'boolean'), false);
$$;
revoke all on function public.posting_rules() from public;
grant execute on function public.posting_rules() to anon, authenticated;
