-- Profile creation on verified phone sign-in (migration 20261226120000). Fixtures roll back.
begin;

-- Unconfirmed phone → a bare profile (since 20261231120000) without any phone.
insert into auth.users (id, phone) values ('50000000-0000-0000-0000-000000000001', '923001234567');
do $$ begin
  if not exists (select 1 from public.profiles where id = '50000000-0000-0000-0000-000000000001'
                 and phone_e164 is null and phone_verified_at is null) then
    raise exception 'Unconfirmed phone was copied, or no bare profile at sign-up';
  end if;
end $$;

-- Confirming the phone creates it, with E.164, an empty display name and default role.
update auth.users set phone_confirmed_at = now() where id = '50000000-0000-0000-0000-000000000001';
do $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = '50000000-0000-0000-0000-000000000001';
  if p.id is null then raise exception 'No profile after phone confirmation'; end if;
  if p.phone_e164 <> '+923001234567' then raise exception 'Wrong phone_e164: %', p.phone_e164; end if;
  if p.display_name <> '' or p.role <> 'user' or p.phone_verified_at is null then
    raise exception 'Unexpected profile defaults';
  end if;
end $$;

-- A new confirmed number is copied over; nothing else changes.
update public.profiles set display_name = 'Ayesha' where id = '50000000-0000-0000-0000-000000000001';
update auth.users set phone = '923211234567', phone_confirmed_at = now()
  where id = '50000000-0000-0000-0000-000000000001';
do $$ begin
  if (select phone_e164 from public.profiles where id = '50000000-0000-0000-0000-000000000001') <> '+923211234567'
     or (select display_name from public.profiles where id = '50000000-0000-0000-0000-000000000001') <> 'Ayesha' then
    raise exception 'Phone change not synced or display name lost';
  end if;
end $$;

-- Email-only and non-Pakistani accounts get a profile without a phone (since 20261231120000).
insert into auth.users (id, email) values ('50000000-0000-0000-0000-000000000002', 'admin@example.test');
insert into auth.users (id, phone, phone_confirmed_at) values ('50000000-0000-0000-0000-000000000003', '447911123456', now());
do $$ begin
  if (select count(*) from public.profiles where id in ('50000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000003')
        and phone_e164 is null and phone_verified_at is null) <> 2 then
    raise exception 'Account without a Pakistani mobile got a phone, or no profile';
  end if;
end $$;

-- Members can't call the trigger function directly.
do $$ begin
  if has_function_privilege('authenticated', 'public.handle_auth_phone_confirmed()', 'EXECUTE')
     or has_function_privilege('anon', 'public.handle_auth_phone_confirmed()', 'EXECUTE') then
    raise exception 'Trigger function is callable by a client role';
  end if;
end $$;

rollback;
