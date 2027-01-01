import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { verifySameOrigin } from "@/lib/security/http";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { csvResultRowSchema } from "@/lib/security/validation";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { ResultStatus, ResultSubjectMark } from "@/types/db";

interface GroupedResult {
  roll_number: string;
  exam_name: string;
  exam_session: string;
  course_slug: string;
  grade: string;
  result_status: ResultStatus;
  certificate_number: string;
  issue_date: string;
  is_published: boolean;
  marks: ResultSubjectMark[];
}

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "results",
      metadata: { action: "csv_import" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as { rows?: unknown[] };
  if (!Array.isArray(body.rows) || body.rows.length === 0) {
    return NextResponse.json({ error: "No CSV rows supplied." }, { status: 400 });
  }
  if (body.rows.length > 5000) {
    return NextResponse.json(
      { error: "Maximum 5,000 rows per upload." },
      { status: 413 }
    );
  }

  const rowErrors: { row: number; message: string }[] = [];
  const grouped = new Map<string, GroupedResult>();

  body.rows.forEach((raw, idx) => {
    const parsed = csvResultRowSchema.safeParse(raw);
    if (!parsed.success) {
      rowErrors.push({
        row: idx + 2,
        message: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      });
      return;
    }
    const r = parsed.data;
    if (r.obtained_marks > r.max_marks) {
      rowErrors.push({
        row: idx + 2,
        message: `obtained_marks (${r.obtained_marks}) exceeds max_marks (${r.max_marks})`,
      });
      return;
    }
    const key = `${r.roll_number.toLowerCase()}::${r.exam_name.toLowerCase()}::${r.exam_session.toLowerCase()}`;
    const existing = grouped.get(key);
    const mark: ResultSubjectMark = {
      subject: r.subject,
      max_marks: r.max_marks,
      obtained_marks: r.obtained_marks,
    };
    if (existing) {
      existing.marks.push(mark);
    } else {
      grouped.set(key, {
        roll_number: r.roll_number,
        exam_name: r.exam_name,
        exam_session: r.exam_session,
        course_slug: r.course_slug,
        grade: r.grade,
        result_status: r.result_status,
        certificate_number: r.certificate_number,
        issue_date: r.issue_date,
        is_published: r.is_published,
        marks: [mark],
      });
    }
  });

  if (rowErrors.length > 0) {
    return NextResponse.json(
      { error: "Validation failed for one or more rows.", rowErrors },
      { status: 400 }
    );
  }

  let imported = 0;
  const missingStudents: string[] = [];

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();

    // Helper to chunk large arrays for PostgREST .in() and batch .upsert()
    const chunk = <T,>(items: readonly T[], size: number): T[][] => {
      const out: T[][] = [];
      for (let i = 0; i < items.length; i += size) {
        out.push(items.slice(i, i + size));
      }
      return out;
    };

    const groupedList = [...grouped.values()];
    const uniqueRolls = [...new Set(groupedList.map((g) => g.roll_number))];
    const uniqueSlugs = [
      ...new Set(groupedList.map((g) => g.course_slug).filter(Boolean)),
    ];

    const studentMap = new Map<
      string,
      { id: string; roll_number: string; course_id: string | null }
    >();
    for (const part of chunk(uniqueRolls, 200)) {
      const { data: students, error: sErr } = await supabase
        .from("students")
        .select("id, roll_number, course_id")
        .in("roll_number", part);
      if (sErr) {
        return NextResponse.json(
          { error: "Unable to look up students for this import." },
          { status: 500 }
        );
      }
      for (const s of students ?? []) {
        studentMap.set(s.roll_number.toLowerCase(), s);
      }
    }

    const courseMap = new Map<string, string>();
    for (const part of chunk(uniqueSlugs, 200)) {
      const { data: courses } = await supabase
        .from("courses")
        .select("id, slug")
        .in("slug", part);
      for (const c of courses ?? []) {
        courseMap.set(c.slug.toLowerCase(), c.id);
      }
    }

    const importable: Record<string, unknown>[] = [];
    for (const g of groupedList) {
      const student = studentMap.get(g.roll_number.toLowerCase());
      if (!student) {
        missingStudents.push(g.roll_number);
        continue;
      }
      const total = g.marks.reduce((s, m) => s + m.max_marks, 0);
      const obtained = g.marks.reduce((s, m) => s + m.obtained_marks, 0);
      const percentage =
        total > 0 ? Number(((obtained / total) * 100).toFixed(2)) : 0;

      importable.push({
        student_id: student.id,
        course_id:
          (g.course_slug && courseMap.get(g.course_slug.toLowerCase())) ||
          student.course_id,
        exam_name: g.exam_name,
        exam_session: g.exam_session,
        marks: g.marks,
        total_marks: total,
        obtained_marks: obtained,
        percentage,
        grade: g.grade,
        result_status: g.result_status,
        certificate_number: g.certificate_number || null,
        issue_date: g.issue_date || null,
        is_published: g.is_published,
      });
    }

    const failedBatches: string[] = [];
    for (const part of chunk(importable, 500)) {
      const { error } = await supabase
        .from("results")
        .upsert(part, { onConflict: "student_id,exam_name,exam_session" });
      if (error) {
        failedBatches.push(error.code || "batch_error");
      } else {
        imported += part.length;
      }
    }

    await logAdminAudit({
      admin,
      action: "csv_import",
      entityType: "results",
      metadata: {
        totalRows: body.rows.length,
        imported,
        missingCount: missingStudents.length,
        failedBatches: failedBatches.length,
      },
    });
    return NextResponse.json({
      ok: failedBatches.length === 0,
      imported,
      skipped: missingStudents.length,
      missingStudents: missingStudents.slice(0, 50),
      failedBatches: failedBatches.length,
    });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const now = new Date().toISOString();
    for (const g of grouped.values()) {
      const student = db.students.find(
        (s) => s.roll_number.toLowerCase() === g.roll_number.toLowerCase()
      );
      if (!student) {
        missingStudents.push(g.roll_number);
        continue;
      }
      const course = g.course_slug
        ? db.courses.find((c) => c.slug.toLowerCase() === g.course_slug.toLowerCase())
        : undefined;
      const total = g.marks.reduce((s, m) => s + m.max_marks, 0);
      const obtained = g.marks.reduce((s, m) => s + m.obtained_marks, 0);
      const percentage = total > 0 ? Number(((obtained / total) * 100).toFixed(2)) : 0;

      const existingIdx = db.results.findIndex(
        (r) =>
          r.student_id === student.id &&
          r.exam_name.toLowerCase() === g.exam_name.toLowerCase() &&
          r.exam_session.toLowerCase() === g.exam_session.toLowerCase()
      );

      const record = {
        id: existingIdx >= 0 ? db.results[existingIdx].id : crypto.randomUUID(),
        student_id: student.id,
        course_id: course?.id ?? student.course_id,
        exam_name: g.exam_name,
        exam_session: g.exam_session,
        marks: g.marks,
        total_marks: total,
        obtained_marks: obtained,
        percentage,
        grade: g.grade,
        result_status: g.result_status,
        certificate_number: g.certificate_number || null,
        issue_date: g.issue_date || null,
        is_published: g.is_published,
        created_at: existingIdx >= 0 ? db.results[existingIdx].created_at : now,
        updated_at: now,
      };
      if (existingIdx >= 0) db.results[existingIdx] = record;
      else db.results.unshift(record);
      imported += 1;
    }
    appendLocalAudit(db, "csv_import", "results", null, { imported, missingStudents });
    writeLocalDb(db);
    return NextResponse.json({ ok: true, imported, missingStudents });
  }

  return NextResponse.json({ error: "Database not configured" }, { status: 503 });
}
