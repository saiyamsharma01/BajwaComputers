-- ============================================================================
-- 0005_rate_limits_cleanup.sql
-- Adds an index on window_start and a service_role-only cleanup function
-- to prevent unbounded growth of public.rate_limits.
--
-- ROLLBACK:
--   -- select cron.unschedule('purge-rate-limits'); -- only if pg_cron enabled
--   drop function if exists public.purge_rate_limits();
--   drop index if exists public.rate_limits_window_idx;
-- ============================================================================

create index if not exists rate_limits_window_idx
  on public.rate_limits (window_start);

create or replace function public.purge_rate_limits()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer;
begin
  delete from public.rate_limits
   where window_start < now() - interval '2 days';
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.purge_rate_limits() from public, anon, authenticated;
grant execute on function public.purge_rate_limits() to service_role;

-- Option A (pg_cron): enable pg_cron extension in Supabase dashboard, then run:
-- select cron.schedule('purge-rate-limits', '17 3 * * *', $$select public.purge_rate_limits()$$);
