import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_RESOURCES, type ResourceConfig } from "@/lib/admin/resources";
import {
  appendLocalAudit,
  readLocalDb,
  writeLocalDb,
  type LocalDbShape,
} from "@/lib/db/local-store";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { ResultSubjectMark } from "@/types/db";

function sanitizePayload(
  config: ResourceConfig,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const field of config.fields) {
    if (!(field.name in raw)) continue;
    const val = raw[field.name];
    if (field.type === "number") {
      if (val === "" || val === null || val === undefined) {
        clean[field.name] = null;
      } else {
        const parsed = Number(val);
        clean[field.name] = Number.isFinite(parsed) ? parsed : null;
      }
    } else if (field.type === "boolean") {
      clean[field.name] = Boolean(val);
    } else if (field.type === "date") {
      clean[field.name] = val === "" ? null : val;
    } else if ((field.type === "relation" || field.name.endsWith("_id")) && val === "") {
      clean[field.name] = null;
    } else if (field.name === "sku" && val === "") {
      clean[field.name] = null;
    } else {
      clean[field.name] = val;
    }
  }

  // Auto-calculate result totals & percentage
  if (config.table === "results" && Array.isArray(clean.marks)) {
    const marks = (clean.marks as ResultSubjectMark[]).map((m) => ({
      subject: String(m.subject || "").trim(),
      max_marks: Number(m.max_marks) || 0,
      obtained_marks: Number(m.obtained_marks) || 0,
    }));
    const total = marks.reduce((s, m) => s + m.max_marks, 0);
    const obtained = marks.reduce((s, m) => s + m.obtained_marks, 0);
    clean.marks = marks;
    clean.total_marks = total;
    clean.obtained_marks = obtained;
    clean.percentage = total > 0 ? Number(((obtained / total) * 100).toFixed(2)) : 0;
  }

  if (config.table === "blog_posts" && clean.status === "published" && !clean.published_at) {
    clean.published_at = new Date().toISOString();
  }

  return clean;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const hasSortOrder = config.fields.some((f) => f.name === "sort_order");
    const query = supabase.from(config.table).select("*");
    const { data, error } = hasSortOrder
      ? await query.order("sort_order", { ascending: true }).order("created_at", { ascending: false })
      : await query.order("created_at", { ascending: false });
    if (error) return safeInternalError(`admin-get-${resource}`, error);
    return NextResponse.json({ rows: data ?? [] });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const rows = Array.isArray(db[key]) ? db[key] : [];
    return NextResponse.json({ rows });
  }

  return NextResponse.json({ rows: [] });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (config.allowCreate === false) {
    return NextResponse.json({ error: "Creation not allowed for this resource." }, { status: 405 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const payload = sanitizePayload(config, body);

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase
      .from(config.table)
      .insert(payload)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await supabase.from("audit_logs").insert({
      admin_user_id: admin.userId,
      action: "create",
      entity_type: config.table,
      entity_id: String((data as { id?: string }).id || ""),
      metadata: { resource },
    });
    return NextResponse.json({ row: data }, { status: 201 });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const list = db[key] as unknown as Record<string, unknown>[];
    const now = new Date().toISOString();
    const row = {
      id: crypto.randomUUID(),
      ...payload,
      created_at: now,
      updated_at: now,
    };
    list.unshift(row);
    appendLocalAudit(db, "create", config.table, String(row.id), { resource });
    writeLocalDb(db);
    return NextResponse.json({ row }, { status: 201 });
  }

  return NextResponse.json({ error: "Database not configured" }, { status: 503 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const body = (await req.json()) as Record<string, unknown>;
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Missing record id" }, { status: 400 });

  const payload = sanitizePayload(config, body);

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase
      .from(config.table)
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await supabase.from("audit_logs").insert({
      admin_user_id: admin.userId,
      action: "update",
      entity_type: config.table,
      entity_id: id,
      metadata: { resource },
    });
    return NextResponse.json({ row: data });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const list = db[key] as unknown as Record<string, unknown>[];
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
    list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
    appendLocalAudit(db, "update", config.table, id, { resource });
    writeLocalDb(db);
    return NextResponse.json({ row: list[idx] });
  }

  return NextResponse.json({ error: "Database not configured" }, { status: 503 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Missing id query param" }, { status: 400 });

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.from(config.table).delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await supabase.from("audit_logs").insert({
      admin_user_id: admin.userId,
      action: "delete",
      entity_type: config.table,
      entity_id: id,
      metadata: { resource },
    });
    return NextResponse.json({ ok: true });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const list = db[key] as unknown as Record<string, unknown>[];
    const next = list.filter((r) => r.id !== id);
    if (next.length === list.length) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    (db as unknown as Record<string, unknown>)[key] = next;
    appendLocalAudit(db, "delete", config.table, id, { resource });
    writeLocalDb(db);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Database not configured" }, { status: 503 });
}
