import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { readLocalDb } from "@/lib/db/local-store";
import { getSiteSettings } from "@/lib/db/queries";
import {
  checkRateLimitDecision,
  getClientIp,
  rateLimitResponse,
  verifyResultPdfToken,
} from "@/lib/security/rate-limit";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { ResultSubjectMark } from "@/types/db";

function hexToRgb(hex: string | undefined, fallback: [number, number, number]) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return rgb(fallback[0], fallback[1], fallback[2]);
  }
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const ipDecision = await checkRateLimitDecision(`pdf-res-ip:${ip}`, 20, 900);
  if (!ipDecision.allowed) return rateLimitResponse(ipDecision);

  const token = req.nextUrl.searchParams.get("token") || "";
  const resultId = verifyResultPdfToken(token);
  if (!resultId) {
    return NextResponse.json(
      { error: "Download link expired or invalid. Please look up the result again." },
      { status: 403 }
    );
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex").slice(0, 16);
  const tokDecision = await checkRateLimitDecision(`pdf-res-tok:${tokenHash}`, 5, 900);
  if (!tokDecision.allowed) return rateLimitResponse(tokDecision);

  let data: {
    roll_number: string;
    student_name: string;
    father_name: string;
    course_title: string;
    exam_name: string;
    exam_session: string;
    marks: ResultSubjectMark[];
    total_marks: number;
    obtained_marks: number;
    percentage: number;
    grade: string;
    result_status: string;
    certificate_number: string | null;
    issue_date: string | null;
  } | null = null;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data: row } = await supabase
      .from("results")
      .select(
        "*, students(roll_number, full_name, father_name), courses(title)"
      )
      .eq("id", resultId)
      .eq("is_published", true)
      .maybeSingle();

    if (row) {
      const student = row.students as {
        roll_number: string;
        full_name: string;
        father_name: string;
      } | null;
      const course = row.courses as { title: string } | null;
      data = {
        roll_number: student?.roll_number || "",
        student_name: student?.full_name || "",
        father_name: student?.father_name || "",
        course_title: course?.title || "",
        exam_name: row.exam_name,
        exam_session: row.exam_session,
        marks: (row.marks as ResultSubjectMark[]) ?? [],
        total_marks: Number(row.total_marks),
        obtained_marks: Number(row.obtained_marks),
        percentage: Number(row.percentage),
        grade: row.grade,
        result_status: row.result_status,
        certificate_number: row.certificate_number,
        issue_date: row.issue_date,
      };
    }
  } else if (isLocalDevMode()) {
    const db = readLocalDb();
    const row = db.results.find((r) => r.id === resultId && r.is_published);
    if (row) {
      const student = db.students.find((s) => s.id === row.student_id);
      const course = db.courses.find((c) => c.id === (row.course_id || student?.course_id));
      data = {
        roll_number: student?.roll_number || "",
        student_name: student?.full_name || "",
        father_name: student?.father_name || "",
        course_title: course?.title || "",
        exam_name: row.exam_name,
        exam_session: row.exam_session,
        marks: row.marks ?? [],
        total_marks: Number(row.total_marks),
        obtained_marks: Number(row.obtained_marks),
        percentage: Number(row.percentage),
        grade: row.grade,
        result_status: row.result_status,
        certificate_number: row.certificate_number,
        issue_date: row.issue_date,
      };
    }
  }

  if (!data) {
    return NextResponse.json({ error: "Result not found." }, { status: 404 });
  }

  const settings = await getSiteSettings();
  const primary = hexToRgb(settings.theme_colors?.primary, [0.06, 0.16, 0.28]);
  const accent = hexToRgb(settings.theme_colors?.accent, [0.85, 0.47, 0.02]);
  const slate = rgb(0.32, 0.36, 0.42);
  const ink = rgb(0.06, 0.09, 0.16);
  const lightBg = rgb(0.96, 0.97, 0.98);
  const border = rgb(0.82, 0.85, 0.89);

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Outer frame
  page.drawRectangle({
    x: 28,
    y: 28,
    width: width - 56,
    height: height - 56,
    borderColor: primary,
    borderWidth: 2,
  });

  // Top header band
  page.drawRectangle({
    x: 28,
    y: height - 134,
    width: width - 56,
    height: 106,
    color: primary,
  });

  page.drawText(settings.brand_name.toUpperCase(), {
    x: 52,
    y: height - 70,
    size: 22,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText("STATEMENT OF MARKS", {
    x: 52,
    y: height - 92,
    size: 11,
    font: bold,
    color: accent,
  });
  if (settings.address) {
    page.drawText(settings.address.slice(0, 80), {
      x: 52,
      y: height - 114,
      size: 8.5,
      font,
      color: rgb(0.86, 0.89, 0.94),
    });
  }

  // Student info box
  let y = height - 166;
  page.drawRectangle({
    x: 48,
    y: y - 96,
    width: width - 96,
    height: 104,
    color: lightBg,
    borderColor: border,
    borderWidth: 1,
  });

  const infoPairs: [string, string][] = [
    ["Student Name", data.student_name],
    ["Roll Number", data.roll_number],
    ["Father / Guardian", data.father_name || "—"],
    ["Course", data.course_title || "—"],
    ["Examination", `${data.exam_name}${data.exam_session ? ` (${data.exam_session})` : ""}`],
    ["Certificate No.", data.certificate_number || "—"],
  ];

  infoPairs.forEach(([label, value], i) => {
    const col = i % 2 === 0 ? 64 : 310;
    const rowY = y - 14 - Math.floor(i / 2) * 30;
    page.drawText(label.toUpperCase(), {
      x: col,
      y: rowY,
      size: 7.5,
      font: bold,
      color: slate,
    });
    page.drawText(String(value).slice(0, 38), {
      x: col,
      y: rowY - 12,
      size: 10.5,
      font: bold,
      color: ink,
    });
  });

  // Subject Marks Table
  y -= 130;
  page.drawRectangle({
    x: 48,
    y: y - 24,
    width: width - 96,
    height: 26,
    color: primary,
  });
  page.drawText("SUBJECT", { x: 64, y: y - 15, size: 9, font: bold, color: rgb(1, 1, 1) });
  page.drawText("MAX MARKS", { x: 350, y: y - 15, size: 9, font: bold, color: rgb(1, 1, 1) });
  page.drawText("OBTAINED", { x: 455, y: y - 15, size: 9, font: bold, color: rgb(1, 1, 1) });

  y -= 24;
  for (const m of data.marks) {
    y -= 26;
    if (y < 180) break;
    page.drawLine({
      start: { x: 48, y },
      end: { x: width - 48, y },
      color: border,
      thickness: 0.75,
    });
    page.drawText(String(m.subject).slice(0, 42), { x: 64, y: y + 8, size: 10, font, color: ink });
    page.drawText(String(m.max_marks), { x: 365, y: y + 8, size: 10, font, color: ink });
    page.drawText(String(m.obtained_marks), { x: 470, y: y + 8, size: 10, font: bold, color: ink });
  }

  // Summary strip
  y -= 54;
  page.drawRectangle({
    x: 48,
    y,
    width: width - 96,
    height: 44,
    color: lightBg,
    borderColor: primary,
    borderWidth: 1,
  });
  page.drawText(
    `Total: ${data.obtained_marks} / ${data.total_marks}    |    Percentage: ${data.percentage}%    |    Grade: ${data.grade || "—"}    |    Result: ${data.result_status.toUpperCase()}`,
    {
      x: 64,
      y: y + 18,
      size: 10,
      font: bold,
      color: primary,
    }
  );

  // Footer verification note
  page.drawLine({
    start: { x: 48, y: 104 },
    end: { x: width - 48, y: 104 },
    color: border,
    thickness: 0.75,
  });
  page.drawText(`Issue Date: ${data.issue_date || "—"}`, {
    x: 48,
    y: 84,
    size: 9,
    font,
    color: slate,
  });
  page.drawText(
    `Digitally generated marksheet • Verify online at ${settings.domain_url || "www.bajwacomputers.in"}/check-result`,
    {
      x: 48,
      y: 66,
      size: 8.5,
      font,
      color: slate,
    }
  );
  if (settings.phone || settings.email) {
    page.drawText(
      [settings.phone, settings.email].filter(Boolean).join(" • "),
      {
        x: 48,
        y: 50,
        size: 8.5,
        font,
        color: slate,
      }
    );
  }

  const pdfBytes = await pdfDoc.save();
  const safeRoll = data.roll_number.replace(/[^a-zA-Z0-9_-]/g, "");

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="result-${safeRoll || "marksheet"}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
