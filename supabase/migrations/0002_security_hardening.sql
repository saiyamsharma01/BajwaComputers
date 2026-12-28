-- ============================================================================
-- Security Hardening Migration (0002)
-- 1. Block scriptable SVG uploads in public-media bucket (raster images only)
-- 2. Enforce append-only audit_logs (prevent admin UPDATE / DELETE tampering)
-- ============================================================================

update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
where id = 'public-media';

-- Explicit deny-by-absence check: ensure no UPDATE/DELETE policy exists on audit_logs
drop policy if exists "Admin update audit_logs" on public.audit_logs;
drop policy if exists "Admin delete audit_logs" on public.audit_logs;

-- Revoke accidental update/delete grants from authenticated on audit_logs
revoke update, delete on public.audit_logs from authenticated, anon;

-- Ensure rate_limits has zero anon/authenticated grants
revoke all on public.rate_limits from anon, authenticated;
