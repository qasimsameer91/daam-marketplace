-- Go-live: the admin console's write actions, each in one audited transaction.
--
-- * review_listing: approve (pending_review / on_hold → active, with published_at and expires_at
--   from app_settings.listing_expiry_days) or reject (→ rejected, with a note shown to the seller).
--   The older moderate_listing() only flips the status and leaves published_at empty, so an
--   approved listing would sort last and never expire.
-- * set_member_suspended: suspend / unsuspend a member (admins only; never yourself, never
--   another admin). Suspension hides the member from public_profiles and blocks posting.
-- Both check the caller's role in `profiles` (is_moderator() / is_admin(), security definer),
-- never JWT claims, and write `audit_log` with the caller as actor. Reports keep using the
-- existing audited moderate_report(). app_settings changes go through the existing admin_manage
-- policy + audit_admin_change trigger (20261110105000).

create or replace function public.review_listing(p_listing_id uuid, p_decision text, p_note text)
returns public.listing_status
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  actor uuid := auth.uid();
  old_row public.listings%rowtype;
  next_status public.listing_status;
  expiry_days int;
  note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if actor is null or not public.is_moderator() then
    raise exception 'Moderator access required' using errcode = '42501';
  end if;
  if p_decision not in ('approve', 'reject') then
    raise exception 'Unknown decision' using errcode = '22023';
  end if;
  if note is not null and char_length(note) > 500 then
    raise exception 'Moderation note too long' using errcode = '22001';
  end if;
  if p_decision = 'reject' and note is null then
    raise exception 'A rejection needs a reason' using errcode = '22023';
  end if;

  select * into old_row from public.listings where id = p_listing_id for update;
  if not found then raise exception 'Listing not found' using errcode = 'P0002'; end if;
  if old_row.status not in ('pending_review', 'on_hold') then
    raise exception 'Listing is not waiting for review' using errcode = '55000';
  end if;

  if p_decision = 'approve' then
    select coalesce((select (s.value #>> '{}')::int from public.app_settings s
                     where s.key = 'listing_expiry_days' and jsonb_typeof(s.value) = 'number'), 30)
      into expiry_days;
    if expiry_days < 1 or expiry_days > 365 then expiry_days := 30; end if;
    next_status := 'active';
    update public.listings set
      status = next_status,
      moderation_note = note,
      published_at = now(),
      expires_at = now() + make_interval(days => expiry_days)
    where id = p_listing_id;
  else
    next_status := 'rejected';
    update public.listings set status = next_status, moderation_note = note
    where id = p_listing_id;
  end if;

  insert into public.audit_log (actor_id, action, target_type, target_id, before, after)
  values (actor, 'listing.' || p_decision, 'listing', p_listing_id::text,
          jsonb_build_object('status', old_row.status),
          jsonb_build_object('status', next_status, 'note', note));
  return next_status;
end $$;
revoke all on function public.review_listing(uuid, text, text) from public;
grant execute on function public.review_listing(uuid, text, text) to authenticated;

create or replace function public.set_member_suspended(p_user_id uuid, p_suspended boolean, p_reason text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  actor uuid := auth.uid();
  target public.profiles%rowtype;
  reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if actor is null or not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if p_user_id = actor then
    raise exception 'You cannot suspend yourself' using errcode = '42501';
  end if;
  if reason is not null and char_length(reason) > 500 then
    raise exception 'Reason too long' using errcode = '22001';
  end if;
  if p_suspended and reason is null then
    raise exception 'A suspension needs a reason' using errcode = '22023';
  end if;
  select * into target from public.profiles where id = p_user_id for update;
  if not found then raise exception 'Member not found' using errcode = 'P0002'; end if;
  if target.role in ('admin', 'super_admin') then
    raise exception 'Admins cannot be suspended here' using errcode = '42501';
  end if;

  update public.profiles set
    is_suspended = p_suspended,
    suspended_reason = case when p_suspended then reason else null end
  where id = p_user_id;

  insert into public.audit_log (actor_id, action, target_type, target_id, before, after)
  values (actor, case when p_suspended then 'user.suspend' else 'user.unsuspend' end,
          'user', p_user_id::text,
          jsonb_build_object('is_suspended', coalesce(target.is_suspended, false)),
          jsonb_build_object('is_suspended', p_suspended, 'reason', reason));
end $$;
revoke all on function public.set_member_suspended(uuid, boolean, text) from public;
grant execute on function public.set_member_suspended(uuid, boolean, text) to authenticated;

-- Staff need every member (not only themselves) on the Users page. Phone numbers stay out of
-- this read too: the app selects named columns only, never phone_e164.
create policy profiles_read_admin on public.profiles for select to authenticated
  using (public.is_admin());
