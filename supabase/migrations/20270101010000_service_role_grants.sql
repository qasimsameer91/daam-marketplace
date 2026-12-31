-- The server's service-role client (lib/supabase/admin.ts) had no SELECT/INSERT/UPDATE/DELETE on
-- any public table in production ("permission denied for table app_settings" on publish, 31 Dec
-- 2026). Supabase no longer adds these grants by itself for tables made by migrations, so they
-- are granted here. service_role is server-only and bypasses RLS by design; anon and
-- authenticated keep exactly the grants and policies they had.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Tables, sequences and functions added by later migrations get the same grants.
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
