import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAudit } from "@/lib/admin/audit";
import { revalidateForResource } from "@/lib/cache/revalidate";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/db";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use 6-digit hex color");
const safeUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" ||
      (v.startsWith("/") && !v.startsWith("//")) ||
      v.startsWith("https://") ||
      v.startsWith("http://"),
    "Must be a relative path or http(s) URL"
  );

const settingsPatchSchema = z
  .object({
    brand_name: z.string().trim().min(1).max(120).optional(),
    tagline: z.string().trim().max(240).optional(),
    domain_url: safeUrl.optional(),
    logo_url: safeUrl.nullable().optional(),
    logo_dark_url: safeUrl.nullable().optional(),
    favicon_url: safeUrl.nullable().optional(),
    phone: z.string().trim().max(40).optional(),
    whatsapp: z.string().trim().max(30).optional(),
    email: z.union([z.literal(""), z.string().trim().email().max(160)]).optional(),
    address: z.string().trim().max(400).optional(),
    working_hours: z.string().trim().max(160).optional(),
    map_embed_url: safeUrl.optional(),
    map_link_url: safeUrl.optional(),
    socials: z
      .object({
        facebook: safeUrl.optional(),
        instagram: safeUrl.optional(),
        youtube: safeUrl.optional(),
        linkedin: safeUrl.optional(),
        x: safeUrl.optional(),
      })
      .strict()
      .optional(),
    theme_colors: z
      .object({
        primary: hexColor,
        primary_hover: hexColor,
        accent: hexColor,
        accent_hover: hexColor,
        surface: hexColor,
        ink: hexColor,
      })
      .strict()
      .optional(),
    home_content: z.record(z.string().max(1200)).optional(),
    about_content: z.record(z.string().max(2000)).optional(),
    footer_content: z.record(z.string().max(600)).optional(),
    seo_defaults: z.record(z.string().max(500)).optional(),
  })
  .strict();

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "site_settings",
      metadata: { action: "read" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super_admin") {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: "site_settings",
      metadata: { action: "update" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Strip read-only metadata fields that the form sends back untouched
  const { id: _id, updated_at: _updatedAt, singleton_key: _key, ...editable } =
    rawBody;
  void _id;
  void _updatedAt;
  void _key;

  const parsed = settingsPatchSchema.safeParse(editable);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please check your settings values.",
      },
      { status: 400 }
    );
  }

  const update = parsed.data;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createServiceSupabaseClient();
      const { data, error } = await supabase
        .from("site_settings")
        .update(update)
        .eq("singleton_key", true)
        .select("*")
        .single();
      if (error) return safeInternalError("settings-update", error);

      await supabase.from("audit_logs").insert({
        admin_user_id: admin.userId,
        action: "update",
        entity_type: "site_settings",
        entity_id: String((data as { id?: string }).id || ""),
        metadata: { fields: Object.keys(update) },
      });

      revalidateForResource("site_settings");
      return NextResponse.json({ settings: data });
    } catch (err) {
      return safeInternalError("settings-update", err);
    }
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    db.site_settings = {
      ...db.site_settings,
      ...(update as Partial<SiteSettings>),
      updated_at: new Date().toISOString(),
    };
    appendLocalAudit(db, "update", "site_settings", db.site_settings.id, {
      fields: Object.keys(update),
    });
    writeLocalDb(db);
    return NextResponse.json({ settings: db.site_settings });
  }

  return NextResponse.json({ error: "Database not configured." }, { status: 503 });
}
