import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { readLocalDb } from "@/lib/db/local-store";
import { verifySameOrigin } from "@/lib/security/http";
import {
  checkRateLimit,
  getClientIp,
  signCertificatePdfToken,
  signResultPdfToken,
  turnstileErrorMessage,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
} from "@/lib/security/rate-limit";
import { resultLookupSchema } from "@/lib/security/validation";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { PublicResultLookup, ResultSubjectMark } from "@/types/db";

function localPrivatePhotoDataUrl(bucket: string, photoPath: string | null): string | null {
  if (!photoPath) return null;
  const safeName = path.basename(photoPath);
  const full = path.join(process.cwd(), ".local-dev", "uploads", bucket, safeName);
  if (!fs.existsSync(full)) return null;
  const ext = path.extname(safeName).toLowerCase();
  const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(full).toString("base64")}`;
}

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  try {
    const ip = getClientIp(req);
    const ipAllowed = await checkRateLimit(`result-ip:${ip}`, 10, 900);
    if (!ipAllowed) {
      return NextResponse.json(
        { error: "Too many result lookups. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    const parsed = resultLookupSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid roll number and date of birth." },
        { status: 400 }
      );
    }

    const { roll_number, date_of_birth, website, turnstile_token } = parsed.data;
    if (website) {
      return NextResponse.json({ error: "No matching published result found." }, { status: 404 });
    }

    const human = await verifyTurnstileWithReason(turnstile_token, ip, {
      expectedAction: "check-result",
    });
    if (!human.ok) {
      return NextResponse.json(
        { error: turnstileErrorMessage(human.reason) },
        { status: turnstileErrorStatus(human.reason) }
      );
    }

    const rollAllowed = await checkRateLimit(
      `result-roll:${roll_number.toLowerCase()}`,
      8,
      900
    );
    if (!rollAllowed) {
      return NextResponse.json(
        { error: "Lookup limit reached for this roll number. Try again shortly." },
        { status: 429 }
      );
    }

    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      const normalizedRoll = roll_number.trim().replace(/[\\%_]/g, "\\$&");

      // Match strictly by roll_number (case-insensitive exact) + exact date_of_birth
      const { data: student, error: sErr } = await supabase
        .from("students")
        .select("id, roll_number, full_name, father_name, photo_path, course_id")
        .ilike("roll_number", normalizedRoll)
        .eq("date_of_birth", date_of_birth)
        .maybeSingle();

      if (sErr || !student) {
        return NextResponse.json(
          { error: "No published result matched that roll number and date of birth." },
          { status: 404 }
        );
      }

      const { data: resRow, error: rErr } = await supabase
        .from("results")
        .select(
          "id, course_id, exam_name, exam_session, marks, total_marks, obtained_marks, percentage, grade, result_status, certificate_number, issue_date, created_at"
        )
        .eq("student_id", student.id)
        .eq("is_published", true)
        .order("issue_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (rErr || !resRow) {
        return NextResponse.json(
          { error: "No published result matched that roll number and date of birth." },
          { status: 404 }
        );
      }

      let courseTitle = "";
      const courseId = resRow.course_id || student.course_id;
      if (courseId) {
        const { data: course } = await supabase
          .from("courses")
          .select("title")
          .eq("id", courseId)
          .maybeSingle();
        courseTitle = course?.title || "";
      }

      let photoUrl: string | null = null;
      if (student.photo_path) {
        const { data: signed } = await supabase.storage
          .from("student-photos")
          .createSignedUrl(student.photo_path, 300);
        photoUrl = signed?.signedUrl ?? null;
      }

      const result: PublicResultLookup = {
        result_id: resRow.id,
        roll_number: student.roll_number,
        student_name: student.full_name,
        father_name: student.father_name || "",
        photo_url: photoUrl,
        course_title: courseTitle,
        exam_name: resRow.exam_name,
        exam_session: resRow.exam_session || "",
        marks: (resRow.marks as ResultSubjectMark[]) ?? [],
        total_marks: Number(resRow.total_marks),
        obtained_marks: Number(resRow.obtained_marks),
        percentage: Number(resRow.percentage),
        grade: resRow.grade || "",
        result_status: resRow.result_status as PublicResultLookup["result_status"],
        certificate_number: resRow.certificate_number,
        issue_date: resRow.issue_date,
        pdf_token: signResultPdfToken(resRow.id, 600),
        certificate_token:
          resRow.result_status === "pass"
            ? signCertificatePdfToken(resRow.id, 600)
            : null,
      };

      return NextResponse.json({ ok: true, result });
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      const student = db.students.find(
        (s) =>
          s.roll_number.toLowerCase() === roll_number.trim().toLowerCase() &&
          s.date_of_birth === date_of_birth
      );
      if (!student) {
        return NextResponse.json(
          { error: "No published result matched that roll number and date of birth." },
          { status: 404 }
        );
      }

      const resRow = db.results
        .filter((r) => r.student_id === student.id && r.is_published)
        .sort((a, b) => (b.issue_date || b.created_at).localeCompare(a.issue_date || a.created_at))[0];

      if (!resRow) {
        return NextResponse.json(
          { error: "No published result matched that roll number and date of birth." },
          { status: 404 }
        );
      }

      const course = db.courses.find((c) => c.id === (resRow.course_id || student.course_id));
      const result: PublicResultLookup = {
        result_id: resRow.id,
        roll_number: student.roll_number,
        student_name: student.full_name,
        father_name: student.father_name,
        photo_url: localPrivatePhotoDataUrl("student-photos", student.photo_path),
        course_title: course?.title || "",
        exam_name: resRow.exam_name,
        exam_session: resRow.exam_session,
        marks: resRow.marks,
        total_marks: Number(resRow.total_marks),
        obtained_marks: Number(resRow.obtained_marks),
        percentage: Number(resRow.percentage),
        grade: resRow.grade,
        result_status: resRow.result_status,
        certificate_number: resRow.certificate_number,
        issue_date: resRow.issue_date,
        pdf_token: signResultPdfToken(resRow.id, 600),
        certificate_token:
          resRow.result_status === "pass"
            ? signCertificatePdfToken(resRow.id, 600)
            : null,
      };

      return NextResponse.json({ ok: true, result });
    }

    return NextResponse.json(
      { error: "Database connection is not configured yet." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
