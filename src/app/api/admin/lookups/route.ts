import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
import { extractSubjectsFromCourse } from "@/lib/courses/subjects";
import { readLocalDb } from "@/lib/db/local-store";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "lookups",
      metadata: { action: "read" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawQ = (req.nextUrl.searchParams.get("q") || "").trim();
  const safeQ = rawQ.replace(/[\\%_]/g, "\\$&");

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    let studentQuery = supabase
      .from("students")
      .select("id, roll_number, full_name, course_id")
      .order("created_at", { ascending: false });

    if (rawQ.length >= 2) {
      studentQuery = studentQuery
        .or(`full_name.ilike.%${safeQ}%,roll_number.ilike.%${safeQ}%`)
        .limit(20);
    } else {
      studentQuery = studentQuery.limit(500);
    }

    const [prodCats, blogCats, courses, students] = await Promise.all([
      supabase
        .from("product_categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("blog_categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("courses")
        .select("id, title, duration, syllabus, is_active, sort_order")
        .order("is_active", { ascending: false })
        .order("sort_order", { ascending: true }),
      studentQuery,
    ]);

    const courseRows = courses.data ?? [];
    const courseSubjects: Record<string, string[]> = {};
    const courseDurations: Record<string, string> = {};
    for (const c of courseRows) {
      courseSubjects[c.id] = extractSubjectsFromCourse(c);
      if (c.duration) courseDurations[c.id] = c.duration;
    }

    const studentRows = students.data ?? [];
    const studentCourses: Record<string, string | null> = {};
    for (const s of studentRows) {
      studentCourses[s.id] = s.course_id ?? null;
    }

    return NextResponse.json({
      product_categories: (prodCats.data ?? []).map((r) => ({
        value: r.id,
        label: r.name,
      })),
      blog_categories: (blogCats.data ?? []).map((r) => ({
        value: r.id,
        label: r.name,
      })),
      courses: courseRows.map((r) => ({
        value: r.id,
        label: r.is_active ? r.title : `${r.title} (Archived)`,
      })),
      students: studentRows.map((r) => ({
        value: r.id,
        label: `${r.roll_number} — ${r.full_name}`,
      })),
      course_subjects: courseSubjects,
      course_durations: courseDurations,
      student_courses: studentCourses,
    });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const sortedCourses = [...db.courses].sort(
      (a, b) => Number(b.is_active) - Number(a.is_active) || a.sort_order - b.sort_order
    );
    const courseSubjects: Record<string, string[]> = {};
    const courseDurations: Record<string, string> = {};
    for (const c of sortedCourses) {
      courseSubjects[c.id] = extractSubjectsFromCourse(c);
      if (c.duration) courseDurations[c.id] = c.duration;
    }
    const studentCourses: Record<string, string | null> = {};
    for (const s of db.students) {
      studentCourses[s.id] = s.course_id ?? null;
    }

    return NextResponse.json({
      product_categories: db.product_categories.map((r) => ({
        value: r.id,
        label: r.name,
      })),
      blog_categories: db.blog_categories.map((r) => ({
        value: r.id,
        label: r.name,
      })),
      courses: sortedCourses.map((r) => ({
        value: r.id,
        label: r.is_active ? r.title : `${r.title} (Archived)`,
      })),
      students: db.students.map((r) => ({
        value: r.id,
        label: `${r.roll_number} — ${r.full_name}`,
      })),
      course_subjects: courseSubjects,
      course_durations: courseDurations,
      student_courses: studentCourses,
    });
  }

  return NextResponse.json({
    product_categories: [],
    blog_categories: [],
    courses: [],
    students: [],
    course_subjects: {},
    course_durations: {},
    student_courses: {},
  });
}
