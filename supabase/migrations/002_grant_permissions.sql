-- Grant schema and table access to logged-in Supabase users.
-- Row Level Security (RLS) still strictly enforces household isolation on every query.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant execute on function public.is_household_member(uuid) to authenticated;
grant execute on function public.has_household_role(uuid, text[]) to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
