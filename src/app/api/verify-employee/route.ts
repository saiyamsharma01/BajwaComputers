import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { readLocalDb } from "@/lib/db/local-store";
import { verifySameOrigin } from "@/lib/security/http";
import {
  checkRateLimit,
  getClientIp,
  turnstileErrorMessage,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
} from "@/lib/security/rate-limit";
import { employeeVerifySchema } from "@/lib/security/validation";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { PublicEmployeeVerification } from "@/types/db";

function localStaffPhotoDataUrl(photoPath: string | null): string | null {
  if (!photoPath) return null;
  const safeName = path.basename(photoPath);
  const full = path.join(process.cwd(), ".local-dev", "uploads", "staff-photos", safeName);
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
    const allowed = await checkRateLimit(`emp-verify:${ip}`, 15, 900);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many verification requests. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    const parsed = employeeVerifySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid employee ID." },
        { status: 400 }
      );
    }

    const { employee_id, website, turnstile_token } = parsed.data;
    if (website) {
      return NextResponse.json({ error: "Employee ID not found." }, { status: 404 });
    }

    const human = await verifyTurnstileWithReason(turnstile_token, ip, {
      expectedAction: "verify-employee",
    });
    if (!human.ok) {
      return NextResponse.json(
        { error: turnstileErrorMessage(human.reason) },
        { status: turnstileErrorStatus(human.reason) }
      );
    }

    // STRICTLY return only: employee_id, full_name, photo_url, role_title, is_active
    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      const safeEmpId = employee_id.trim().replace(/[\\%_]/g, "\\$&");
      const { data: row, error } = await supabase
        .from("employees")
        .select("employee_id, full_name, photo_path, role_title, is_active")
        .ilike("employee_id", safeEmpId)
        .maybeSingle();

      if (error || !row) {
        return NextResponse.json(
          { error: "No employee record matched that ID." },
          { status: 404 }
        );
      }

      let photoUrl: string | null = null;
      if (row.photo_path) {
        const { data: signed } = await supabase.storage
          .from("staff-photos")
          .createSignedUrl(row.photo_path, 300);
        photoUrl = signed?.signedUrl ?? null;
      }

      const employee: PublicEmployeeVerification = {
        employee_id: row.employee_id,
        full_name: row.full_name,
        photo_url: photoUrl,
        role_title: row.role_title,
        is_active: Boolean(row.is_active),
      };

      return NextResponse.json({ ok: true, employee });
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      const match = db.employees.find(
        (e) => e.employee_id.toLowerCase() === employee_id.trim().toLowerCase()
      );
      if (!match) {
        return NextResponse.json(
          { error: "No employee record matched that ID." },
          { status: 404 }
        );
      }

      const employee: PublicEmployeeVerification = {
        employee_id: match.employee_id,
        full_name: match.full_name,
        photo_url: localStaffPhotoDataUrl(match.photo_path),
        role_title: match.role_title,
        is_active: Boolean(match.is_active),
      };

      return NextResponse.json({ ok: true, employee });
    }

    return NextResponse.json(
      { error: "Database connection is not configured yet." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
