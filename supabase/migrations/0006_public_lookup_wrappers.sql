-- ============================================================================
-- 0006_public_lookup_wrappers.sql
-- Thin service_role-only wrappers in public schema delegating to the
-- unexposed private.* SECURITY DEFINER lookup functions (BC-015).
--
-- ROLLBACK:
--   drop function if exists public.lookup_student_result(text, date);
--   drop function if exists public.verify_employee_public(text);
-- ============================================================================

create or replace function public.lookup_student_result(
  p_roll_number text,
  p_dob date
)
returns table (
  result_id uuid,
  roll_number text,
  student_name text,
  father_name text,
  photo_path text,
  course_title text,
  exam_name text,
  exam_session text,
  marks jsonb,
  total_marks numeric,
  obtained_marks numeric,
  percentage numeric,
  grade text,
  result_status text,
  certificate_number text,
  issue_date date
)
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select * from private.lookup_student_result(p_roll_number, p_dob);
$$;

revoke all on function public.lookup_student_result(text, date) from public, anon, authenticated;
grant execute on function public.lookup_student_result(text, date) to service_role;

create or replace function public.verify_employee_public(
  p_employee_id text
)
returns table (
  employee_id text,
  full_name text,
  photo_path text,
  role_title text,
  is_active boolean
)
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select * from private.verify_employee_public(p_employee_id);
$$;

revoke all on function public.verify_employee_public(text) from public, anon, authenticated;
grant execute on function public.verify_employee_public(text) to service_role;
