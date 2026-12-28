import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const ALLOWED_BUCKETS = new Set(["public-media", "student-photos", "staff-photos"]);
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

function extForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    case "image/svg+xml":
      return "svg";
    default:
      return "bin";
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file");
  const bucket = String(formData.get("bucket") || "public-media");

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid bucket" }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image format. Use JPEG, PNG, WebP, AVIF, or SVG." },
      { status: 400 }
    );
  }
  const maxBytes = bucket === "public-media" ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `File too large. Max ${maxBytes / (1024 * 1024)} MB.` },
      { status: 400 }
    );
  }

  const filename = `${Date.now()}-${crypto.randomUUID()}.${extForMime(file.type)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.storage.from(bucket).upload(filename, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (bucket === "public-media") {
      const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
      return NextResponse.json({ url: data.publicUrl, path: filename });
    }
    return NextResponse.json({ path: filename });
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

  return NextResponse.json({ error: "Storage not configured" }, { status: 503 });
}
