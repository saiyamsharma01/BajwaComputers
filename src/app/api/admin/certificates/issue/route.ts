import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAudit } from "@/lib/admin/audit";
import { isUuid } from "@/lib/admin/schema";
import {
  appendLocalAudit,
  readLocalDb,
  writeLocalDb,
} from "@/lib/db/local-store";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { mapDbError } from "@/lib/security/db-errors";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";
import {
  signCertificatePdfToken,
  signResultPdfToken,
} from "@/lib/security/rate-limit";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const issueSchema = z
  .object({
    student_id: z.string().min(1).max(80),
    course_id: z.string().max(80).nullable().optional(),
    application_no: z.string().trim().min(1).max(60),
    guardian_name: z.string().trim().max(100).default(""),
    resident_of: z.string().trim().max(180).default(""),
    from_date: z.string().trim().max(20).nullable().optional(),
    issue_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    exam_name: z.string().trim().min(1).max(120).default("Final Diploma Exam"),
    exam_session: z.string().trim().max(40).default(""),
    obtained_marks: z.coerce.number().finite().min(0).max(10000).default(0),
    total_marks: z.coerce.number().finite().min(1).max(10000).default(100),
    grade: z.string().trim().max(16).default("A"),
  })
  .strict()
  .refine((d) => d.obtained_marks <= d.total_marks, {
    message: "Obtained marks cannot exceed total marks.",
    path: ["obtained_marks"],
  });

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "certificates",
      metadata: { action: "issue_certificate" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let parsedData: z.infer<typeof issueSchema>;
  try {
    const parsed = issueSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check all required certificate fields.",
        },
        { status: 400 }
      );
    }
    parsedData = parsed.data;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const pct = Number(
    ((parsedData.obtained_marks / parsedData.total_marks) * 100).toFixed(2)
  );
  const sessionLabel =
    parsedData.exam_session || parsedData.issue_date.slice(0, 4);
  const marksArray = [
    {
      subject: parsedData.exam_name,
      max_marks: parsedData.total_marks,
      obtained_marks: parsedData.obtained_marks,
    },
  ];

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    if (!isUuid(parsedData.student_id)) {
      return NextResponse.json(
        { error: "student_id must be a valid UUID." },
        { status: 422 }
      );
    }
    if (parsedData.course_id && !isUuid(parsedData.course_id)) {
      return NextResponse.json(
        { error: "course_id must be a valid UUID." },
        { status: 422 }
      );
    }

    try {
      const supabase = createServiceSupabaseClient();

      // Verify student exists before mutating
      const { data: existingStudent, error: findErr } = await supabase
        .from("students")
        .select("id")
        .eq("id", parsedData.student_id)
        .maybeSingle();
      if (findErr) return safeInternalError("cert-issue-find-student", findErr);
      if (!existingStudent) {
        return NextResponse.json(
          { error: "Student not found." },
          { status: 404 }
        );
      }

      // 1. Update student's printable fields so future lookups stay in sync
      const studentPatch: Record<string, unknown> = {
        father_name: parsedData.guardian_name,
        address: parsedData.resident_of,
      };
      if (parsedData.from_date && /^\d{4}-\d{2}-\d{2}$/.test(parsedData.from_date)) {
        studentPatch.enrollment_date = parsedData.from_date;
      }
      if (parsedData.course_id) {
        studentPatch.course_id = parsedData.course_id;
      }

      const { error: stErr } = await supabase
        .from("students")
        .update(studentPatch)
        .eq("id", parsedData.student_id);
      if (stErr) {
        const mapped = mapDbError(stErr);
        if (mapped) {
          return NextResponse.json({ error: mapped.message }, { status: mapped.status });
        }
        return safeInternalError("cert-issue-student", stErr);
      }

      // 2. Upsert published PASS result carrying certificate_number & issue_date
      const { data: existing } = await supabase
        .from("results")
        .select("id")
        .eq("student_id", parsedData.student_id)
        .eq("exam_name", parsedData.exam_name)
        .eq("exam_session", sessionLabel)
        .maybeSingle();

      let resultId = "";
      if (existing?.id) {
        const { data: upd, error: uErr } = await supabase
          .from("results")
          .update({
            course_id: parsedData.course_id || null,
            marks: marksArray,
            total_marks: parsedData.total_marks,
            obtained_marks: parsedData.obtained_marks,
            percentage: pct,
            grade: parsedData.grade,
            result_status: "pass",
            certificate_number: parsedData.application_no,
            issue_date: parsedData.issue_date,
            is_published: true,
          })
          .eq("id", existing.id)
          .select("id")
          .single();
        if (uErr || !upd) return safeInternalError("cert-issue-update", uErr);
        resultId = upd.id;
      } else {
        const { data: ins, error: iErr } = await supabase
          .from("results")
          .insert({
            student_id: parsedData.student_id,
            course_id: parsedData.course_id || null,
            exam_name: parsedData.exam_name,
            exam_session: sessionLabel,
            marks: marksArray,
            total_marks: parsedData.total_marks,
            obtained_marks: parsedData.obtained_marks,
            percentage: pct,
            grade: parsedData.grade,
            result_status: "pass",
            certificate_number: parsedData.application_no,
            issue_date: parsedData.issue_date,
            is_published: true,
          })
          .select("id")
          .single();
        if (iErr || !ins) return safeInternalError("cert-issue-insert", iErr);
        resultId = ins.id;
      }

      await supabase.from("audit_logs").insert({
        admin_user_id: admin.userId,
        action: "issue_certificate",
        entity_type: "results",
        entity_id: resultId,
        metadata: {
          student_id: parsedData.student_id,
          certificate_number: parsedData.application_no,
        },
      });

      return NextResponse.json({
        ok: true,
        result_id: resultId,
        certificate_token: signCertificatePdfToken(resultId, 3600),
        pdf_token: signResultPdfToken(resultId, 3600),
      });
    } catch (err) {
      return safeInternalError("cert-issue", err);
    }
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const sIdx = db.students.findIndex((s) => s.id === parsedData.student_id);
    if (sIdx === -1) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }
    const now = new Date().toISOString();
    db.students[sIdx] = {
      ...db.students[sIdx],
      father_name: parsedData.guardian_name,
      address: parsedData.resident_of,
      enrollment_date: parsedData.from_date || db.students[sIdx].enrollment_date,
      course_id: parsedData.course_id || db.students[sIdx].course_id,
      updated_at: now,
    };

    const existingIdx = db.results.findIndex(
      (r) =>
        r.student_id === parsedData.student_id &&
        r.exam_name === parsedData.exam_name &&
        r.exam_session === sessionLabel
    );

    let resultId = "";
    if (existingIdx !== -1) {
      resultId = db.results[existingIdx].id;
      db.results[existingIdx] = {
        ...db.results[existingIdx],
        course_id: parsedData.course_id || db.students[sIdx].course_id,
        marks: marksArray,
        total_marks: parsedData.total_marks,
        obtained_marks: parsedData.obtained_marks,
        percentage: pct,
        grade: parsedData.grade,
        result_status: "pass",
        certificate_number: parsedData.application_no,
        issue_date: parsedData.issue_date,
        is_published: true,
        updated_at: now,
      };
    } else {
      resultId = crypto.randomUUID();
      db.results.unshift({
        id: resultId,
        student_id: parsedData.student_id,
        course_id: parsedData.course_id || db.students[sIdx].course_id,
        exam_name: parsedData.exam_name,
        exam_session: sessionLabel,
        marks: marksArray,
        total_marks: parsedData.total_marks,
        obtained_marks: parsedData.obtained_marks,
        percentage: pct,
        grade: parsedData.grade,
        result_status: "pass",
        certificate_number: parsedData.application_no,
        issue_date: parsedData.issue_date,
        is_published: true,
        created_at: now,
        updated_at: now,
      });
    }

    appendLocalAudit(db, "issue_certificate", "results", resultId, {
      student_id: parsedData.student_id,
      certificate_number: parsedData.application_no,
    });
    writeLocalDb(db);

    return NextResponse.json({
      ok: true,
      result_id: resultId,
      certificate_token: signCertificatePdfToken(resultId, 3600),
      pdf_token: signResultPdfToken(resultId, 3600),
    });
  }

  return NextResponse.json({ error: "Database not configured." }, { status: 503 });
}
