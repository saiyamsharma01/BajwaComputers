# Bajwa Computers — Operations Runbook

## 1. Environment Variables (Names Only)

Set in **Vercel → Project Settings → Environment Variables** (Production & Preview) and locally in `.env` (never committed):

| Variable | Required | Scope | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public | Canonical URL for SEO, sitemap, OpenGraph |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public | Publishable/anon key (RLS-scoped) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only | Privileged server key for admin APIs, RPCs & uploads |
| `RESULT_PDF_SECRET` | Yes (≥32 chars) | Server-only | HMAC-SHA256 signing key for marksheet/certificate tokens |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Paired | Public | Cloudflare Turnstile site key (set **both** keys or neither) |
| `TURNSTILE_SECRET_KEY` | Paired | Server-only | Cloudflare Turnstile secret key |
| `CRON_SECRET` | Optional | Server-only | Bearer secret protecting `/api/cron/purge-rate-limits` |
| `LOCAL_DEV_MODE` | Dev-only | Local | Must be unset/`false` in production (enforced by `scripts/check-env.mjs`) |

## 2. Applying Migrations (In Order)

Always test in a staging Supabase project before production:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_security_hardening.sql`
3. `supabase/migrations/0003_fix_rls_and_service_grants.sql`
4. `supabase/migrations/0004_create_order_rpc.sql` (verify with `supabase/tests/create_order.sql` inside a rolled-back transaction)
5. `supabase/migrations/0005_rate_limits_cleanup.sql`
6. `supabase/migrations/0006_public_lookup_wrappers.sql`

Every migration `0004–0006` contains its exact `ROLLBACK` SQL in a header comment.

## 3. Admin Roles & RBAC Matrix (Decision D2)

| Role | Permissions |
| --- | --- |
| `super_admin` | Full access to all resources, settings, certificates, students, results, employees, private media, CSV import |
| `editor` | Read/create/update (no delete) on content (`sliders`, `highlights`, `courses`, `faculty`, `gallery`, `reviews`, `product-categories`, `products`, `blog-categories`, `blog`); read/update on `enquiries` & `orders`. Denied everywhere else (`403` + `audit_logs`). |

## 4. Key Rotation

- **`RESULT_PDF_SECRET`:** Update in Vercel and redeploy. Existing 10-minute PDF links immediately expire (students simply re-lookup).
- **`SUPABASE_SERVICE_ROLE_KEY`:** Rotate in Supabase → API Settings, update Vercel, redeploy immediately.
- **`TURNSTILE_*`:** Create/rotate widget in Cloudflare Dashboard → update **both** keys in Vercel → redeploy.
- **`CRON_SECRET`:** Generate new 32-byte random hex string → update Vercel → redeploy.

## 5. Backups & Monitoring

- **Supabase:** Confirm automated daily backups and Point-in-Time Recovery (PITR) are enabled in the Supabase Dashboard (owner action).
- **Uptime check:** Point your monitor at `GET /api/health` (returns `200 { "status": "ok" }` or `503`).
- **Logs:** `src/instrumentation.ts` emits one structured JSON line per server error (no headers, cookies, bodies, or query strings).

## 6. Adding a New Admin Resource Safely

1. Add the resource definition to `src/lib/admin/resources.ts`.
2. Add it to `EDITOR_PERMISSIONS` **or** `SUPER_ADMIN_ONLY_RESOURCES` in `src/lib/admin/permissions.ts` (`permissions.test.ts` enforces full coverage).
3. If publicly visible, add its key to `PUBLIC_CATALOG_RESOURCES` in `src/lib/cache/revalidate.ts`.
4. Run `npm test`, `npm run typecheck`, `npm run lint`.
