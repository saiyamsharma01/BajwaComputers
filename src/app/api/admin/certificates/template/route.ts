import { NextResponse } from "next/server";
import { readCertificateTemplateBytes } from "@/lib/certificates/render-pdf";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";

/**
 * Serves the signed certificate background ONLY to authenticated administrators
 * so the blank official template is never exposed publicly.
 */
export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bytes = readCertificateTemplateBytes();
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Certificate template not found." },
      { status: 404 }
    );
  }
}
