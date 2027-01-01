import { CertificateStudioClient } from "@/components/admin/CertificateStudioClient";
import { readLocalDb } from "@/lib/db/local-store";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { Course, ExamResult, Student } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminCertificateStudioPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return (
      <section className="border border-red-200 bg-red-50 p-8 text-red-900">
        <h1 className="font-display text-2xl">403 — Access Denied</h1>
        <p className="mt-2 text-sm">
          Only super administrators can issue student certificates.
        </p>
      </section>
    );
  }

  const settings = await getSiteSettings();
  let students: Student[] = [];
  let courses: Course[] = [];
  let results: ExamResult[] = [];

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const [s, c, r] = await Promise.all([
      supabase.from("students").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("courses").select("*").order("sort_order", { ascending: true }),
      supabase.from("results").select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    students = (s.data ?? []) as Student[];
    courses = (c.data ?? []) as Course[];
    results = (r.data ?? []) as ExamResult[];
  } else if (isLocalDevMode()) {
    const db = readLocalDb();
    students = db.students;
    courses = db.courses;
    results = db.results;
  }

  return (
    <CertificateStudioClient
      students={students}
      courses={courses}
      results={results}
      brandName={settings.brand_name}
      siteUrl={
        process.env.NEXT_PUBLIC_SITE_URL ||
        settings.domain_url ||
        "https://bajwa-computers.vercel.app"
      }
    />
  );
}
