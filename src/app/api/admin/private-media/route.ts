import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { detectImageMimeByMagicBytes } from "@/lib/security/http";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const ALLOWED_PRIVATE_BUCKETS = new Set(["student-photos", "staff-photos"]);
const SAFE_FILENAME = /^[a-zA-Z0-9._-]+$/;

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "private_media",
      metadata: { action: "read" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const bucket = req.nextUrl.searchParams.get("bucket") || "";
  const rawPath = req.nextUrl.searchParams.get("path") || "";

  if (!ALLOWED_PRIVATE_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid bucket" }, { status: 400 });
  }

  const safeName = path.basename(rawPath);
  if (
    !safeName ||
    safeName !== rawPath ||
    safeName.includes("..") ||
    !SAFE_FILENAME.test(safeName)
  ) {
    return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(safeName, 60);
    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    await logAdminAudit({
      admin,
      action: "view_private_media",
      entityType: "storage_objects",
      entityId: safeName,
      metadata: { bucket },
    });
    return NextResponse.redirect(data.signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "private, max-age=30",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (isLocalDevMode()) {
    const baseDir = path.resolve(process.cwd(), ".local-dev", "uploads", bucket);
    const fullPath = path.resolve(baseDir, safeName);
    if (!fullPath.startsWith(baseDir + path.sep) || !fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const buf = fs.readFileSync(fullPath);
    const mime = detectImageMimeByMagicBytes(buf);
    if (!mime) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 415 });
    }

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Cache-Control": "private, max-age=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return NextResponse.json({ error: "Storage not configured" }, { status: 503 });
}
