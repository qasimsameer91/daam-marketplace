-- Transactional tests for real messaging + notifications (20261231121000_real_messaging.sql).
begin;
insert into auth.users (id) values
  ('21000000-0000-0000-0000-000000000001'),
  ('21000000-0000-0000-0000-000000000002'),
  ('21000000-0000-0000-0000-000000000003');
insert into public.profiles (id, display_name, phone_e164, role) values
  ('21000000-0000-0000-0000-000000000001', 'Msg seller', 'fixture-msg-seller', 'user'),
  ('21000000-0000-0000-0000-000000000002', 'Msg buyer', 'fixture-msg-buyer', 'user'),
  ('21000000-0000-0000-0000-000000000003', 'Msg outsider', 'fixture-msg-outsider', 'user')
  -- Since 20261231120000 the auth.users insert above already made a bare profile.
  on conflict (id) do update set display_name = excluded.display_name, phone_e164 = excluded.phone_e164, role = excluded.role;
insert into public.listings (id, short_id, slug, seller_id, title, price_pkr, condition, status) values
  ('31000000-0000-0000-0000-000000000001', 'msgtst01', 'msg-active', '21000000-0000-0000-0000-000000000001', 'Msg active', 1000, 'used', 'active'),
  ('31000000-0000-0000-0000-000000000002', 'msgtst02', 'msg-draft', '21000000-0000-0000-0000-000000000001', 'Msg draft', 1000, 'used', 'draft');

-- Function privileges: only signed-in users may call the new entry points; triggers not callable.
do $$ begin
  if has_function_privilege('anon', 'public.start_conversation(uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'public.mark_conversation_read(uuid)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.start_conversation(uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.messages_after_insert()', 'EXECUTE') then
    raise exception 'Messaging function privileges are incorrect';
  end if;
  if has_column_privilege('authenticated', 'public.conversations', 'buyer_unread', 'UPDATE')
     or has_column_privilege('authenticated', 'public.messages', 'read_at', 'UPDATE')
     or has_column_privilege('authenticated', 'public.messages', 'flagged', 'INSERT')
     or has_table_privilege('authenticated', 'public.notifications', 'INSERT') then
    raise exception 'Clients can write bookkeeping columns or notifications directly';
  end if;
end $$;

set local role anon;
do $$ begin
  begin
    perform public.start_conversation('31000000-0000-0000-0000-000000000001');
    raise exception 'Anonymous visitor started a conversation';
  exception when insufficient_privilege then null; end;
  begin
    perform 1 from public.notifications;
    raise exception 'Anonymous visitor can read notifications';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

set local role authenticated;
-- Seller cannot open a conversation on their own listing.
select set_config('request.jwt.claim.sub', '21000000-0000-0000-0000-000000000001', true);
do $$ begin
  begin
    perform public.start_conversation('31000000-0000-0000-0000-000000000001');
    raise exception 'Seller opened a conversation on own listing';
  exception when insufficient_privilege then null; end;
end $$;

-- Buyer starts a conversation; calling again returns the same one; drafts are refused.
select set_config('request.jwt.claim.sub', '21000000-0000-0000-0000-000000000002', true);
do $$
declare first_id uuid; second_id uuid; c record; n record;
begin
  first_id := public.start_conversation('31000000-0000-0000-0000-000000000001');
  second_id := public.start_conversation('31000000-0000-0000-0000-000000000001');
  if first_id is null or first_id <> second_id then
    raise exception 'start_conversation is not idempotent';
  end if;
  select * into c from public.conversations where id = first_id;
  if c.buyer_id <> auth.uid() or c.seller_id <> '21000000-0000-0000-0000-000000000001' then
    raise exception 'Conversation participants are wrong';
  end if;
  begin
    perform public.start_conversation('31000000-0000-0000-0000-000000000002');
    raise exception 'Buyer opened a conversation on a draft listing';
  exception when insufficient_privilege then null; end;
  begin
    perform public.start_conversation('31000000-0000-0000-0000-000000000099');
    raise exception 'Buyer opened a conversation on a missing listing';
  exception when insufficient_privilege then null; end;

  insert into public.messages (conversation_id, sender_id, kind, body)
    values (first_id, auth.uid(), 'text', 'Is it still   available?');
  insert into public.messages (conversation_id, sender_id, kind, body)
    values (first_id, auth.uid(), 'text', 'Can I send token money on Easypaisa?');
  select * into c from public.conversations where id = first_id;
  if c.seller_unread <> 2 or coalesce(c.buyer_unread, 0) <> 0
     or c.last_message_preview <> 'Can I send token money on Easypaisa?' then
    raise exception 'Conversation bookkeeping is wrong (seller_unread %, preview %)', c.seller_unread, c.last_message_preview;
  end if;
  if not exists (select 1 from public.messages where conversation_id = first_id and flagged
                 and flag_reasons = array['payment_keyword']) then
    raise exception 'Payment keyword message was not flagged';
  end if;
  -- The sender gets no notification about their own message.
  if exists (select 1 from public.notifications where user_id = auth.uid()) then
    raise exception 'Sender was notified about own message';
  end if;
end $$;
reset role;

-- One unread notification per conversation, refreshed with the latest preview.
do $$
declare n record;
begin
  if (select count(*) from public.notifications
      where user_id = '21000000-0000-0000-0000-000000000001' and type = 'new_message') <> 1 then
    raise exception 'Recipient notifications were not collapsed into one';
  end if;
  select * into n from public.notifications where user_id = '21000000-0000-0000-0000-000000000001';
  if n.body <> 'Can I send token money on Easypaisa?' or n.data ->> 'sender_name' <> 'Msg buyer'
     or n.link not like '/messages/%' or n.read_at is not null
     or n.body ~ 'fixture-msg' or n.data::text ~ 'fixture-msg' then
    raise exception 'Notification content is wrong or leaks a phone number';
  end if;
end $$;

set local role authenticated;
-- Outsider: cannot see the conversation, its messages or other people's notifications.
select set_config('request.jwt.claim.sub', '21000000-0000-0000-0000-000000000003', true);
do $$
declare conv uuid;
begin
  if exists (select 1 from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001')
     or exists (select 1 from public.messages m join public.conversations c on c.id = m.conversation_id
                where c.listing_id = '31000000-0000-0000-0000-000000000001')
     or exists (select 1 from public.notifications) then
    raise exception 'Outsider can see messaging data';
  end if;
  update public.notifications set read_at = now();
  select id into conv from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001';
  if conv is not null then raise exception 'Outsider can find the conversation'; end if;
  begin
    perform public.mark_conversation_read('00000000-0000-0000-0000-000000000000');
    raise exception 'Outsider marked an unknown conversation read';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$
declare conv uuid;
begin
  if exists (select 1 from public.notifications where read_at is not null
             and user_id = '21000000-0000-0000-0000-000000000001') then
    raise exception 'Outsider marked another user''s notification read';
  end if;
  select id into conv from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001';
  perform set_config('daam.test_conv', conv::text, true);
end $$;
set local role authenticated;
do $$ begin
  begin
    perform public.mark_conversation_read(current_setting('daam.test_conv')::uuid);
    raise exception 'Outsider marked a conversation read';
  exception when insufficient_privilege then null; end;
end $$;

-- Seller reads the conversation: unread cleared, messages stamped, notification closed.
select set_config('request.jwt.claim.sub', '21000000-0000-0000-0000-000000000001', true);
do $$
declare conv uuid; c record;
begin
  select id into conv from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001';
  if conv is null then raise exception 'Seller cannot see the conversation'; end if;
  if (select count(*) from public.notifications where read_at is null) <> 1 then
    raise exception 'Seller cannot see own notification';
  end if;
  perform public.mark_conversation_read(conv);
  select * into c from public.conversations where id = conv;
  if c.seller_unread <> 0 or exists (select 1 from public.messages where conversation_id = conv and read_at is null)
     or exists (select 1 from public.notifications where read_at is null) then
    raise exception 'mark_conversation_read did not clear state';
  end if;
  -- Seller replies: buyer gets an unread count and a notification.
  insert into public.messages (conversation_id, sender_id, kind, body)
    values (conv, auth.uid(), 'text', 'Yes, still available');
  -- Marking one own notification as read works through RLS (column grant on read_at).
end $$;
reset role;
do $$ begin
  if (select buyer_unread from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001') <> 1
     or (select count(*) from public.notifications where user_id = '21000000-0000-0000-0000-000000000002' and read_at is null) <> 1 then
    raise exception 'Reply did not notify the buyer';
  end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '21000000-0000-0000-0000-000000000002', true);
do $$
declare affected int; conv uuid;
begin
  update public.notifications set read_at = now() where read_at is null;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Buyer could not mark own notifications read'; end if;
  begin
    update public.notifications set title = 'Changed';
    raise exception 'Buyer changed notification text';
  exception when insufficient_privilege then null; end;

  -- Throttle: 20 messages a minute at most.
  select id into conv from public.conversations where listing_id = '31000000-0000-0000-0000-000000000001';
  begin
    for i in 1..25 loop
      insert into public.messages (conversation_id, sender_id, kind, body) values (conv, auth.uid(), 'text', 'spam ' || i);
    end loop;
    raise exception 'Message throttle did not trigger';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise; end if;
  end;
end $$;

-- Blocking hides the conversation from start_conversation and mark_conversation_read.
insert into public.blocks (blocker_id, blocked_id)
  values ('21000000-0000-0000-0000-000000000002', '21000000-0000-0000-0000-000000000001');
do $$ begin
  begin
    perform public.start_conversation('31000000-0000-0000-0000-000000000001');
    raise exception 'Blocked conversation was reopened';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
                 and schemaname = 'public' and tablename = 'messages')
     or not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
                 and schemaname = 'public' and tablename = 'notifications')
     or not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
                 and schemaname = 'public' and tablename = 'conversations') then
    raise exception 'Realtime publication is missing messaging tables';
  end if;
end $$;
rollback;
