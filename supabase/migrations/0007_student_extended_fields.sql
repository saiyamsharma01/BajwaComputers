-- ============================================================================
-- 0007_student_extended_fields.sql
-- Adds extended student registry fields requested by Bajwa Computers Admin:
--   sr_no, course_duration, grade, registration_no, certification_no,
--   aadhaar_last4 (strictly 4 digits or empty), gender.
-- Safe, additive, idempotent; inherits existing RLS on public.students.
-- ============================================================================

alter table public.students
  add column if not exists sr_no text not null default '',
  add column if not exists course_duration text not null default '',
  add column if not exists grade text not null default '',
  add column if not exists registration_no text not null default '',
  add column if not exists certification_no text not null default '',
  add column if not exists aadhaar_last4 text not null default '',
  add column if not exists gender text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'students_aadhaar_last4_check'
  ) then
    alter table public.students
      add constraint students_aadhaar_last4_check
      check (aadhaar_last4 = '' or aadhaar_last4 ~ '^\d{4}$');
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'students_gender_check'
  ) then
    alter table public.students
      add constraint students_gender_check
      check (gender in ('', 'Male', 'Female', 'Other'));
  end if;
end $$;

create index if not exists idx_students_sr_no
  on public.students (sr_no)
  where sr_no <> '';

create index if not exists idx_students_registration_no
  on public.students (registration_no)
  where registration_no <> '';

create index if not exists idx_students_certification_no
  on public.students (certification_no)
  where certification_no <> '';

-- Refresh PostgREST schema cache so new columns are available immediately
notify pgrst, 'reload schema';
