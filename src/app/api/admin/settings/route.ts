import { NextRequest, NextResponse } from "next/server";
import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/db";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as Partial<SiteSettings>;
  const allowedKeys: (keyof SiteSettings)[] = [
    "brand_name",
    "tagline",
    "domain_url",
    "logo_url",
    "logo_dark_url",
    "favicon_url",
    "phone",
    "whatsapp",
    "email",
    "address",
    "working_hours",
    "map_embed_url",
    "map_link_url",
    "socials",
    "theme_colors",
    "home_content",
    "about_content",
    "footer_content",
    "seo_defaults",
  ];

  const update: Record<string, unknown> = {};
  for (const key of allowedKeys) {
    if (key in body) update[key] = body[key];
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase
      .from("site_settings")
      .update(update)
      .eq("singleton_key", true)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await supabase.from("audit_logs").insert({
      admin_user_id: admin.userId,
      action: "update",
      entity_type: "site_settings",
      entity_id: String((data as { id?: string }).id || ""),
      metadata: { fields: Object.keys(update) },
    });

    return NextResponse.json({ settings: data });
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

  return NextResponse.json({ error: "Database not configured" }, { status: 503 });
}
