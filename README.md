<div align="center">

# Bajwa Computers

**Dynamic, mobile-responsive web platform for a computer training institute**  
Built with **Next.js 15**, **TypeScript**, **Tailwind CSS v4**, and **Supabase**

[Features](#features) · [Architecture](#architecture--security) · [Getting Started](#getting-started) · [Deployment](#deployment-vercel)

</div>

---

## Overview

A full-stack, database-driven website and management console built for **Bajwa Computers** (South City Phase - 1, Umarpura, Batala, Punjab). All institute content, logo, contact details, courses, student reviews, center photos, social links, products, blog articles, and theme colours are loaded dynamically from PostgreSQL (Supabase) and managed through a protected `/admin` console—with zero dead links and strict row-level security.

---

## Features

### Public Website
| Route | Description |
| --- | --- |
| `/` | Dynamic hero slider (scroll-snap carousel), institute overview, stats, Why Choose Us, featured courses, projects, verified student reviews, gallery, contact strip, and footer |
| `/about` | Institute story, mission & pillars, faculty directory, and certifications/accreditations |
| `/courses` & `/courses/[slug]` | Filterable course catalog (`Computer Basics`, `Digital Marketing`, `Tally`, `Web Design`, `Photoshop`, `3D Animation`) with duration, fee details, syllabus accordion, and enquiry form |
| `/shop` & `/shop/[slug]` | Product catalog, category filters, search, persistent slide-over cart, and validated order request form with server-side price calculation |
| `/check-result` | Rate-limited student exam result lookup by Roll Number + Date of Birth with official `pdf-lib` marksheet PDF download |
| `/verify-employee` | Privacy-first employee ID verification returning strictly **name, photo, role, and active status** |
| `/blog` & `/blog/[slug]` | Articles with category filtering, search, reading time, tags, and XSS-safe Markdown rendering (`react-markdown` + `rehype-sanitize`) |
| `/contact` | Validated enquiry form, embedded Google Map, WhatsApp & click-to-call buttons, and working hours |
| `/sitemap.xml` & `/robots.txt` | Dynamically generated from live database records |

### Admin Console (`/admin`)
- Protected by Supabase Auth + `public.admin_users` role verification (`super_admin` / `editor`)
- Dashboard overview with live KPI counts, recent enquiries, recent orders, and audit log
- Full CRUD management for **16 modules**: Hero Sliders, Highlights & Projects, Courses, Faculty, Certificates, Gallery, Reviews, Product Categories, Products, Order Requests, Students, Results, Employees, Blog Categories, Blog Posts, and Enquiries
- **Bulk CSV Result Upload** with downloadable sample template, client-side preview, row-by-row Zod validation, and automatic total/percentage calculation
- **Media & Private Photo Uploads** directly to Supabase Storage (`public-media`, `student-photos`, `staff-photos`)
- **Site Settings Editor** for brand name, logo uploads, live theme colours, contact details, map embed, socials, page copy, and SEO defaults

---

## Architecture & Security

```mermaid
flowchart LR
    U[Public Visitor] --> N[Next.js App Router]
    A[Authenticated Admin] --> M[Middleware + Auth Check] --> N
    N -->|Public SELECT only| R[Supabase RLS - public schema]
    N -->|Server-only service role| P[Unexposed private schema RPCs]
    P --> L[lookup_student_result]
    P --> E[verify_employee_public]
    P --> RL[check_rate_limit]
    N -->|HMAC-signed 10m token| PDF[pdf-lib Marksheet PDF]
```

- **Strict Row-Level Security (RLS)** enabled across all **21 tables** using explicit `TO anon` / `TO authenticated` clauses and `WITH CHECK` policies on updates.
- **Unexposed `private` Schema**: `is_admin()`, `is_super_admin()`, `check_rate_limit()`, `lookup_student_result()`, and `verify_employee_public()` live in `private` and are revoked from `PUBLIC`/`anon`/`authenticated`.
- **Private Storage Buckets**: `student-photos` and `staff-photos` are never public; short-lived signed URLs are minted server-side only after a verified lookup.
- **Signed PDF Downloads**: `/api/results/pdf` verifies an expiring HMAC-SHA256 token before streaming the PDF, preventing result enumeration.
- **Abuse & Spam Protection**: PostgreSQL-backed persistent rate limiting (serverless-safe), honeypot fields, submission timing guard, Zod validation, and optional Cloudflare Turnstile verification.
- **Server-Side Order Pricing**: `/api/orders` recomputes line totals and grand totals directly from database product prices.
- **Safe Markdown & Headers**: Blog content is sanitized via `rehype-sanitize`, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are set globally in `next.config.ts`.
- **No Exposed Secrets**: `SUPABASE_SERVICE_ROLE_KEY`, `RESULT_PDF_SECRET`, and `TURNSTILE_SECRET_KEY` are strictly server-only.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Components, Route Handlers) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 + dynamic DB-driven CSS custom properties |
| Backend / DB / Auth / Storage | Supabase (`@supabase/ssr`, `@supabase/supabase-js`) |
| Validation | Zod |
| PDF Generation | `pdf-lib` (pure JavaScript, serverless-compatible) |
| CSV Parsing | PapaParse |
| Markdown | `react-markdown`, `remark-gfm`, `rehype-sanitize` |
| Icons | Lucide React |

---

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── (public routes)   # /, /about, /courses, /shop, /check-result, /verify-employee, /blog, /contact
│   │   ├── admin/            # /admin/login and protected (panel) console
│   │   ├── api/              # enquiries, orders, check-result, results/pdf, verify-employee, admin/*
│   │   ├── robots.ts         # Dynamic robots.txt
│   │   └── sitemap.ts        # Dynamic sitemap.xml
│   ├── components/           # Shared UI, carousel, cart drawer, forms, admin console components
│   ├── lib/
│   │   ├── admin/            # Declarative CRUD resource definitions
│   │   ├── db/               # Unified Supabase queries + local dev file store
│   │   ├── security/         # Auth check, rate limiting, HMAC tokens, Turnstile, Zod schemas
│   │   └── supabase/         # Browser, SSR server, and server-only service-role clients
│   ├── middleware.ts         # Supabase session refresh for /admin & /api/admin
│   └── types/db.ts           # TypeScript database interfaces
├── supabase/
│   ├── migrations/
│   │   └── 0001_initial_schema.sql   # Full schema, indexes, private RPCs, RLS & storage buckets
│   ├── seed.sql                      # Real Bajwa Computers content (logo, reviews, photos, 6 courses)
│   └── seed.dev.sql                  # Optional dev-only starter rows (do NOT run in prod)
├── .env.example
└── next.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ (tested on v25)
- **npm** 10+
- A **Supabase** project (or `LOCAL_DEV_MODE=true` for quick offline preview)

### 1. Clone & Install

```bash
git clone https://github.com/saiyamsharma01/BajwaComputers.git
cd BajwaComputers
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (prod) | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (prod) | Publishable / anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes (prod) | **Server-only** service role key (never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Your deployed site URL (used for sitemap, robots & OpenGraph) |
| `RESULT_PDF_SECRET` | Yes (prod) | Random 32+ byte secret (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile secret key |
| `LOCAL_DEV_MODE` | Dev only | Set `true` only when testing locally without Supabase |
| `LOCAL_DEV_ADMIN_EMAIL` | Dev only | Admin email used in local dev mode |
| `LOCAL_DEV_ADMIN_PASSWORD` | Dev only | Admin password used in local dev mode |

### 3. Set Up Supabase

1. Run **`supabase/migrations/0001_initial_schema.sql`** in **Supabase → SQL Editor**.
2. Run **`supabase/seed.sql`** to seed Bajwa Computers' real institute settings, official logo, hero slides, center photos, verified student reviews, and 6 core courses (do not run `seed.dev.sql` in production).
3. In **Project Settings → Data API → Exposed schemas**, ensure `private` is **not** exposed.
4. Create an admin user in **Authentication → Users** (Auto Confirm checked), then grant access in SQL Editor:

```sql
insert into public.admin_users (user_id, email, full_name, role, is_active)
values (
  'PASTE-AUTH-USER-UUID-HERE',
  'admin@bajwacomputers.in',
  'Administrator',
  'super_admin',
  true
);
```

### 4. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/admin/login` for the admin console).

---

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Create optimized production build
npm run start      # Start production server
npm run typecheck  # Run strict TypeScript checking
```

---

## Bulk CSV Result Import Format

Download the built-in template from **`/admin/results`** or structure your CSV with these columns (multiple rows sharing `roll_number` + `exam_name` + `exam_session` are grouped into one marksheet automatically):

```csv
roll_number,exam_name,exam_session,course_slug,subject,max_marks,obtained_marks,grade,result_status,certificate_number,issue_date,is_published
BC-2026-001,Final Assessment,2026-Q4,computer-basics,MS Word,100,88,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,computer-basics,MS Excel,100,82,A+,pass,CERT-2026-001,2026-12-20,true
```

---

## Deployment (Vercel)

1. Import `saiyamsharma01/BajwaComputers` into **Vercel**.
2. Add all production environment variables from the table above (leave `LOCAL_DEV_MODE` unset).
3. Click **Deploy**.
4. Under **Settings → Domains**, connect your custom domain in Vercel once DNS is ready.
5. In **Supabase → Authentication → URL Configuration**, set **Site URL** to your deployed URL and add `<your-domain>/**` to **Redirect URLs**.
6. Sign into `/admin/login` to set exact course fees, add faculty, certificates, shop products, blog posts, students, results, and employees.

---

## License

Private project for **Bajwa Computers** (Batala, Punjab). All rights reserved.
