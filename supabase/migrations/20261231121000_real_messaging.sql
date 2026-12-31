-- Real messaging + notifications (master plan Phase 8, first slice). Go-live, 31 Dec 2026.
-- * Conversation bookkeeping (last message, unread counts) runs in triggers, so clients never
--   write those columns.
-- * A new message notifies the other participant (one unread "new_message" notification per
--   conversation at a time; later messages refresh it instead of stacking).
-- * Database-side throttle: at most 20 messages per sender per minute.
-- * Messages that mention advance/token payments are flagged for moderators.
-- * start_conversation / mark_conversation_read are the only new entry points; both run the
--   existing participant/block predicates. No phone number is read or returned anywhere.

create index if not exists messages_sender_recent on public.messages (sender_id, created_at desc);
create index if not exists notifications_unread_conversation on public.notifications
  (user_id, (data ->> 'conversation_id')) where read_at is null and type = 'new_message';

create function public.messages_before_insert() returns trigger
language plpgsql security definer set search_path = pg_catalog, public as $$
declare recent int;
begin
  if new.sender_id is not null then
    select count(*) into recent from public.messages
      where sender_id = new.sender_id and created_at > now() - interval '1 minute';
    if recent >= 20 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
  end if;
  new.created_at := now();
  new.read_at := null;
  new.flagged := false;
  new.flag_reasons := '{}';
  if new.body is not null and new.body ~* '(advance|token|easypaisa|jazz ?cash|پیشگی|ٹوکن)' then
    new.flagged := true;
    new.flag_reasons := array['payment_keyword'];
  end if;
  return new;
end $$;

create function public.messages_after_insert() returns trigger
language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  c public.conversations%rowtype;
  recipient uuid;
  preview text;
  sender_name text;
  refreshed int;
begin
  select * into c from public.conversations where id = new.conversation_id for update;
  if not found then return new; end if;

  preview := case new.kind
    when 'offer' then 'Offer: Rs ' || to_char(new.offer_pkr, 'FM999,999,999')
    when 'image' then 'Photo'
    else left(regexp_replace(coalesce(new.body, ''), '\s+', ' ', 'g'), 140)
  end;

  if new.sender_id is null then
    update public.conversations
      set last_message_at = new.created_at, last_message_preview = preview
      where id = c.id;
    return new;
  end if;

  recipient := case when new.sender_id = c.buyer_id then c.seller_id else c.buyer_id end;
  update public.conversations set
    last_message_at = new.created_at,
    last_message_preview = preview,
    buyer_unread = case when recipient = c.buyer_id then coalesce(buyer_unread, 0) + 1 else buyer_unread end,
    seller_unread = case when recipient = c.seller_id then coalesce(seller_unread, 0) + 1 else seller_unread end,
    is_archived_buyer = false,
    is_archived_seller = false
  where id = c.id;

  select display_name into sender_name from public.profiles where id = new.sender_id;
  update public.notifications set
    body = preview,
    created_at = now(),
    data = data || jsonb_build_object('sender_name', coalesce(sender_name, ''))
  where user_id = recipient and type = 'new_message' and read_at is null
    and data ->> 'conversation_id' = c.id::text;
  get diagnostics refreshed = row_count;
  if refreshed = 0 then
    insert into public.notifications (user_id, type, title, body, link, data) values (
      recipient, 'new_message', 'New message', preview, '/messages/' || c.id::text,
      jsonb_build_object('conversation_id', c.id, 'listing_id', c.listing_id,
                         'sender_name', coalesce(sender_name, '')));
  end if;
  return new;
end $$;

revoke all on function public.messages_before_insert() from public;
revoke all on function public.messages_after_insert() from public;

create trigger messages_before_insert before insert on public.messages
  for each row execute function public.messages_before_insert();
create trigger messages_after_insert after insert on public.messages
  for each row execute function public.messages_after_insert();

-- Buyer opens (or reopens) the conversation for a listing. Returns the conversation id.
create function public.start_conversation(p_listing_id uuid) returns uuid
language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  me uuid := auth.uid();
  seller uuid;
  conv uuid;
begin
  if me is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  select id into conv from public.conversations where listing_id = p_listing_id and buyer_id = me;
  if conv is not null then
    if public.can_access_conversation(conv) then return conv; end if;
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select seller_id into seller from public.listings where id = p_listing_id;
  if seller = me then
    raise exception 'own_listing' using errcode = '42501';
  end if;
  if seller is null or not public.can_open_conversation(p_listing_id, seller) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.conversations (listing_id, buyer_id, seller_id)
    values (p_listing_id, me, seller)
    on conflict (listing_id, buyer_id) do nothing
    returning id into conv;
  if conv is null then
    select id into conv from public.conversations where listing_id = p_listing_id and buyer_id = me;
  end if;
  return conv;
end $$;

-- The caller has read the conversation: clear their unread count, stamp the other side's
-- messages as read and close the matching "new message" notification.
create function public.mark_conversation_read(p_conversation_id uuid) returns void
language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  me uuid := auth.uid();
  c public.conversations%rowtype;
begin
  if me is null or not public.can_access_conversation(p_conversation_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into c from public.conversations where id = p_conversation_id;
  update public.conversations set
    buyer_unread = case when me = c.buyer_id then 0 else buyer_unread end,
    seller_unread = case when me = c.seller_id then 0 else seller_unread end
  where id = c.id;
  update public.messages set read_at = now()
    where conversation_id = c.id and read_at is null
      and sender_id is not null and sender_id <> me;
  update public.notifications set read_at = now()
    where user_id = me and type = 'new_message' and read_at is null
      and data ->> 'conversation_id' = c.id::text;
end $$;

revoke all on function public.start_conversation(uuid) from public;
revoke all on function public.mark_conversation_read(uuid) from public;
grant execute on function public.start_conversation(uuid) to authenticated;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

-- Live updates. Realtime applies the same RLS policies to every subscriber.
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['messages', 'conversations', 'notifications'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;
