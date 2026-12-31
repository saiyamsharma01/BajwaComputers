import { NextRequest, NextResponse } from "next/server";
import {
  extractMonthsLabel,
  formatCertDate,
  formatCertMarks,
  type CertificateData,
} from "@/lib/certificates/layout";
import { renderCertificatePdf } from "@/lib/certificates/render-pdf";
import { readLocalDb } from "@/lib/db/local-store";
import { verifyCertificatePdfToken } from "@/lib/security/rate-limit";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const resultId = verifyCertificatePdfToken(token);
  if (!resultId) {
    return NextResponse.json(
      {
        error:
          "Certificate download link expired or invalid. Please verify your Roll No. & Date of Birth again.",
      },
      { status: 403 }
    );
  }

  let certData: CertificateData | null = null;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data: row } = await supabase
      .from("results")
      .select(
        "id, exam_name, exam_session, total_marks, obtained_marks, percentage, grade, result_status, certificate_number, issue_date, is_published, students(roll_number, full_name, father_name, address, enrollment_date), courses(title, duration)"
      )
      .eq("id", resultId)
      .eq("is_published", true)
      .maybeSingle();

    if (row && row.result_status === "pass") {
      const student = row.students as unknown as {
        roll_number: string;
        full_name: string;
        father_name: string;
        address: string;
        enrollment_date: string | null;
      } | null;
      const course = row.courses as unknown as {
        title: string;
        duration: string;
      } | null;

      if (student) {
        certData = {
          application_no: row.certificate_number || student.roll_number,
          roll_no: student.roll_number,
          diploma_title: course?.title || row.exam_name || "COMPUTER APPLICATION",
          student_name: student.full_name,
          guardian_name: student.father_name || "",
          resident_of: student.address || "",
          duration_months: extractMonthsLabel(course?.duration),
          course_name: course?.title || row.exam_name || "",
          from_date: formatCertDate(student.enrollment_date),
          to_date: formatCertDate(row.issue_date),
          issue_date: formatCertDate(row.issue_date),
          marks: formatCertMarks(
            Number(row.percentage),
            row.grade,
            Number(row.obtained_marks),
            Number(row.total_marks)
          ),
        };
      }
    }
  } else if (isLocalDevMode()) {
    const db = readLocalDb();
    const row = db.results.find(
      (r) => r.id === resultId && r.is_published && r.result_status === "pass"
    );
    if (row) {
      const student = db.students.find((s) => s.id === row.student_id);
      const course = db.courses.find(
        (c) => c.id === (row.course_id || student?.course_id)
      );
      if (student) {
        certData = {
          application_no: row.certificate_number || student.roll_number,
          roll_no: student.roll_number,
          diploma_title: course?.title || row.exam_name || "COMPUTER APPLICATION",
          student_name: student.full_name,
          guardian_name: student.father_name || "",
          resident_of: student.address || "",
          duration_months: extractMonthsLabel(course?.duration),
          course_name: course?.title || row.exam_name || "",
          from_date: formatCertDate(student.enrollment_date),
          to_date: formatCertDate(row.issue_date),
          issue_date: formatCertDate(row.issue_date),
          marks: formatCertMarks(
            Number(row.percentage),
            row.grade,
            Number(row.obtained_marks),
            Number(row.total_marks)
          ),
        };
      }
    }
  }

  if (!certData) {
    return NextResponse.json(
      { error: "Verified passed certificate not found." },
      { status: 404 }
    );
  }

  const pdfBytes = await renderCertificatePdf(certData);
  const safeRoll = certData.roll_no.replace(/[^a-zA-Z0-9_-]/g, "") || "student";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="certificate-${safeRoll}.pdf"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
