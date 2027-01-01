import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAudit } from "@/lib/admin/audit";
import { renderCertificatePdf } from "@/lib/certificates/render-pdf";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";

const certPayloadSchema = z.object({
  application_no: z.string().max(60).default(""),
  roll_no: z.string().max(60).default(""),
  diploma_title: z.string().max(80).default(""),
  student_name: z.string().max(100).default(""),
  guardian_name: z.string().max(100).default(""),
  resident_of: z.string().max(160).default(""),
  duration_months: z.string().max(30).default(""),
  course_name: z.string().max(120).default(""),
  from_date: z.string().max(40).default(""),
  to_date: z.string().max(40).default(""),
  issue_date: z.string().max(40).default(""),
  marks: z.string().max(40).default(""),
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
      metadata: { action: "pdf_preview" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const parsed = certPayloadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check certificate fields." },
        { status: 400 }
      );
    }

    const pdfBytes = await renderCertificatePdf(parsed.data);
    const safeRoll =
      parsed.data.roll_no.replace(/[^a-zA-Z0-9_-]/g, "") || "certificate";

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificate-${safeRoll}.pdf"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return safeInternalError("admin-cert-pdf", err);
  }
}
