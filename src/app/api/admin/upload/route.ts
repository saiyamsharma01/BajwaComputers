import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  detectImageMimeByMagicBytes,
  extForVerifiedMime,
  safeInternalError,
  verifySameOrigin,
} from "@/lib/security/http";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const ALLOWED_BUCKETS = new Set(["public-media", "student-photos", "staff-photos"]);

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ip = getClientIp(req);
  const allowed = await checkRateLimit(`admin-upload:${admin.userId}:${ip}`, 30, 900);
  if (!allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const bucket = String(formData.get("bucket") || "public-media");

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
  }
  if (bucket !== "public-media" && admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "storage_upload",
      metadata: { bucket },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  // Strictly block SVG/HTML/scriptable formats before reading
  if (
    file.type === "image/svg+xml" ||
    file.name.toLowerCase().endsWith(".svg") ||
    file.name.toLowerCase().endsWith(".html") ||
    file.name.toLowerCase().endsWith(".htm")
  ) {
    return NextResponse.json(
      { error: "SVG and HTML uploads are blocked for security. Use JPEG, PNG, WebP, or AVIF." },
      { status: 400 }
    );
  }

  const maxBytes = bucket === "public-media" ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `File must be between 1 byte and ${maxBytes / (1024 * 1024)} MB.` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const verifiedMime = detectImageMimeByMagicBytes(buffer);
  if (!verifiedMime) {
    return NextResponse.json(
      { error: "Invalid image content. Only genuine JPEG, PNG, WebP, or AVIF files are allowed." },
      { status: 400 }
    );
  }

  // Generate unpredictable server-controlled filename (blocks path traversal)
  const filename = `${Date.now()}-${crypto.randomUUID()}.${extForVerifiedMime(verifiedMime)}`;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createServiceSupabaseClient();
      const { error } = await supabase.storage.from(bucket).upload(filename, buffer, {
        contentType: verifiedMime,
        upsert: false,
      });
      if (error) {
        return safeInternalError("upload", error);
      }

      await logAdminAudit({
        admin,
        action: "upload",
        entityType: "storage_objects",
        entityId: filename,
        metadata: { bucket, mime: verifiedMime },
      });

      if (bucket === "public-media") {
        const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
        return NextResponse.json({ url: data.publicUrl, path: filename });
      }
      return NextResponse.json({ path: filename });
    } catch (err) {
      return safeInternalError("upload", err);
    }
  }

  if (isLocalDevMode()) {
    const targetDir =
      bucket === "public-media"
        ? path.join(process.cwd(), "public", "uploads")
        : path.join(process.cwd(), ".local-dev", "uploads", bucket);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, filename), buffer);

    if (bucket === "public-media") {
      return NextResponse.json({ url: `/uploads/${filename}`, path: filename });
    }
    return NextResponse.json({ path: filename });
  }

  return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
}
