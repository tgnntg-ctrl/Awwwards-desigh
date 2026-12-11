-- "จำเครื่องนี้" (remember this device): staff PIN login whose session lasts 30 days instead of 14 hours.
-- Same PIN check, lockout and audit as spin_staff_login (it calls it), then stretches only that new session.
-- Logging out (spin_staff_logout) still ends it at once. Safe to run more than once.
create or replace function public.spin_staff_remember(p_pin text) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare r jsonb;
begin
  r := spin_staff_login(p_pin);
  if r ? 'token' then
    update spin_sessions set expires_at = now() + interval '30 days' where token = (r->>'token')::uuid;
  end if;
  return r;
end $$;

revoke all on function public.spin_staff_remember(text) from public;
grant execute on function public.spin_staff_remember(text) to anon, authenticated;
