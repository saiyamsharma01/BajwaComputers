import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { verifySameOrigin } from "@/lib/security/http";
import {
  checkRateLimit,
  getClientIp,
  isBotByTiming,
  turnstileErrorMessage,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
} from "@/lib/security/rate-limit";
import { enquirySchema } from "@/lib/security/validation";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  try {
    const ip = getClientIp(req);
    const allowed = await checkRateLimit(`enquiry:${ip}`, 6, 900);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { error: "Please correct the highlighted fields.", fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Honeypot / fast-bot silently dropped
    if (data.website || isBotByTiming(data.started_at, 1000)) {
      return NextResponse.json({
        ok: true,
        message: "Thank you! Your enquiry has been received.",
      });
    }

    const human = await verifyTurnstileWithReason(data.turnstile_token, ip, {
      expectedAction: "enquiry",
    });
    if (!human.ok) {
      return NextResponse.json(
        { error: turnstileErrorMessage(human.reason) },
        { status: turnstileErrorStatus(human.reason) }
      );
    }

    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      const { error } = await supabase.from("enquiries").insert({
        source_type: data.source_type,
        course_id: data.course_id || null,
        name: data.name,
        email: data.email || "",
        phone: data.phone,
        subject: data.subject || "",
        message: data.message,
        status: "new",
      });
      if (error) {
        return NextResponse.json(
          { error: "Could not save your enquiry right now. Please try again." },
          { status: 500 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: "Thank you! Your enquiry has been received. Our team will reach out soon.",
      });
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      const now = new Date().toISOString();
      const id = crypto.randomUUID();
      db.enquiries.unshift({
        id,
        source_type: data.source_type,
        course_id: data.course_id || null,
        name: data.name,
        email: data.email || "",
        phone: data.phone,
        subject: data.subject || "",
        message: data.message,
        status: "new",
        admin_notes: "",
        created_at: now,
        updated_at: now,
      });
      appendLocalAudit(db, "public_submit", "enquiries", id, { source: data.source_type });
      writeLocalDb(db);
      return NextResponse.json({
        ok: true,
        message: "Thank you! Your enquiry has been received. Our team will reach out soon.",
      });
    }

    return NextResponse.json(
      { error: "Database connection is not configured yet." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
