import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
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
      .select("id, roll_number, full_name")
      .order("created_at", { ascending: false });

    if (rawQ.length >= 2) {
      studentQuery = studentQuery
        .or(`full_name.ilike.%${safeQ}%,roll_number.ilike.%${safeQ}%`)
        .limit(20);
    } else {
      studentQuery = studentQuery.limit(500);
    }

    const [prodCats, blogCats, courses, students] = await Promise.all([
      supabase.from("product_categories").select("id, name").order("sort_order", { ascending: true }),
      supabase.from("blog_categories").select("id, name").order("sort_order", { ascending: true }),
      supabase.from("courses").select("id, title").order("sort_order", { ascending: true }),
      studentQuery,
    ]);

    return NextResponse.json({
      product_categories: (prodCats.data ?? []).map((r) => ({
        value: r.id,
        label: r.name,
      })),
      blog_categories: (blogCats.data ?? []).map((r) => ({
        value: r.id,
        label: r.name,
      })),
      courses: (courses.data ?? []).map((r) => ({
        value: r.id,
        label: r.title,
      })),
      students: (students.data ?? []).map((r) => ({
        value: r.id,
        label: `${r.roll_number} — ${r.full_name}`,
      })),
    });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    return NextResponse.json({
      product_categories: db.product_categories.map((r) => ({
        value: r.id,
        label: r.name,
      })),
      blog_categories: db.blog_categories.map((r) => ({
        value: r.id,
        label: r.name,
      })),
      courses: db.courses.map((r) => ({
        value: r.id,
        label: r.title,
      })),
      students: db.students.map((r) => ({
        value: r.id,
        label: `${r.roll_number} — ${r.full_name}`,
      })),
    });
  }

  return NextResponse.json({
    product_categories: [],
    blog_categories: [],
    courses: [],
    students: [],
  });
}
