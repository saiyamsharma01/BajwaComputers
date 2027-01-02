import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { logAdminAudit } from "@/lib/admin/audit";
import { can } from "@/lib/admin/permissions";
import { revalidateForResource } from "@/lib/cache/revalidate";
import { suggestGrade } from "@/lib/courses/subjects";
import { ADMIN_RESOURCES, type ResourceConfig } from "@/lib/admin/resources";
import { buildResourceSchema, isUuid } from "@/lib/admin/schema";
import {
  appendLocalAudit,
  readLocalDb,
  writeLocalDb,
  type LocalDbShape,
} from "@/lib/db/local-store";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import { mapDbError } from "@/lib/security/db-errors";
import { safeInternalError, verifySameOrigin } from "@/lib/security/http";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { ResultSubjectMark } from "@/types/db";

const SENSITIVE_TABLES = new Set([
  "students",
  "results",
  "employees",
  "enquiries",
  "orders",
]);

function stripServerControlledFields(
  raw: Record<string, unknown>
): Record<string, unknown> {
  const clean: Record<string, unknown> = { ...raw };
  delete clean.created_at;
  delete clean.updated_at;
  delete clean.created_by;
  return clean;
}

function finalizePayload(
  config: ResourceConfig,
  validated: Record<string, unknown>
): Record<string, unknown> {
  const clean: Record<string, unknown> = { ...validated };
  delete clean.id;

  for (const field of config.fields) {
    if (!(field.name in clean)) continue;
    if (field.name === "sku" && clean[field.name] === "") {
      clean[field.name] = null;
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
    const percentage =
      total > 0 ? Number(((obtained / total) * 100).toFixed(2)) : 0;
    clean.percentage = percentage;
    if (!String(clean.grade || "").trim() && total > 0) {
      clean.grade = suggestGrade(percentage);
    }
  }

  if (
    config.table === "blog_posts" &&
    clean.status === "published" &&
    !clean.published_at
  ) {
    clean.published_at = new Date().toISOString();
  }

  return clean;
}

function dbErrorResponse(context: string, error: { code?: string | null }) {
  const mapped = mapDbError(error);
  if (mapped) {
    return NextResponse.json(
      { error: mapped.message },
      { status: mapped.status }
    );
  }
  return safeInternalError(context, error);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  if (!can(admin.role, resource, "read")) {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: config.table,
      metadata: { resource, action: "read" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawLimit = req.nextUrl.searchParams.get("limit");
  const rawOffset = req.nextUrl.searchParams.get("offset");
  const limit = rawLimit ? Number(rawLimit) : null;
  const offset = rawOffset ? Number(rawOffset) : 0;

  if (
    (limit !== null && (!Number.isInteger(limit) || limit < 1 || limit > 100)) ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    return NextResponse.json(
      { error: "Invalid pagination parameters." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const hasSortOrder = config.fields.some((f) => f.name === "sort_order");
    let query = supabase.from(config.table).select("*");
    query = hasSortOrder
      ? query
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false })
      : query.order("created_at", { ascending: false });
    if (limit !== null) {
      query = query.range(offset, offset + limit - 1);
    }
    const { data, error } = await query;
    if (error) return dbErrorResponse(`admin-get-${resource}`, error);
    return NextResponse.json({ rows: data ?? [] });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const rows = Array.isArray(db[key]) ? db[key] : [];
    const sliced = limit !== null ? rows.slice(offset, offset + limit) : rows;
    return NextResponse.json({ rows: sliced });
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
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }
  if (config.allowCreate === false) {
    return NextResponse.json(
      { error: "Creation not allowed for this resource." },
      { status: 405 }
    );
  }

  if (!can(admin.role, resource, "create")) {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: config.table,
      metadata: { resource, action: "create" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = stripServerControlledFields(
      (await req.json()) as Record<string, unknown>
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = buildResourceSchema(config, "create").safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please check the submitted fields.",
      },
      { status: 422 }
    );
  }

  const payload = finalizePayload(config, parsed.data as Record<string, unknown>);
  const changedFields = Object.keys(payload);

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase
      .from(config.table)
      .insert(payload)
      .select("*")
      .single();
    if (error) return dbErrorResponse(`admin-post-${resource}`, error);

    await logAdminAudit({
      admin,
      action: "create",
      entityType: config.table,
      entityId: String((data as { id?: string }).id || ""),
      metadata: {
        resource,
        fields: SENSITIVE_TABLES.has(config.table)
          ? changedFields
          : changedFields,
      },
    });
    revalidateForResource(resource);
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
    appendLocalAudit(db, "create", config.table, String(row.id), {
      resource,
      fields: changedFields,
    });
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
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  if (!can(admin.role, resource, "update")) {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: config.table,
      metadata: { resource, action: "update" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = stripServerControlledFields(
      (await req.json()) as Record<string, unknown>
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = String(body.id || "");
  if (!id || (isSupabaseConfigured() && !isUuid(id))) {
    return NextResponse.json({ error: "Invalid record id." }, { status: 400 });
  }

  const parsed = buildResourceSchema(config, "update").safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please check the submitted fields.",
      },
      { status: 422 }
    );
  }

  const payload = finalizePayload(config, parsed.data as Record<string, unknown>);
  const changedFields = Object.keys(payload);

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase
      .from(config.table)
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error) return dbErrorResponse(`admin-patch-${resource}`, error);

    await logAdminAudit({
      admin,
      action: "update",
      entityType: config.table,
      entityId: id,
      metadata: { resource, fields: changedFields },
    });
    revalidateForResource(resource);
    return NextResponse.json({ row: data });
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const key = config.table as keyof LocalDbShape;
    const list = db[key] as unknown as Record<string, unknown>[];
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    list[idx] = {
      ...list[idx],
      ...payload,
      updated_at: new Date().toISOString(),
    };
    appendLocalAudit(db, "update", config.table, id, {
      resource,
      fields: changedFields,
    });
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
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { resource } = await context.params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  if (!can(admin.role, resource, "delete")) {
    await logAdminAudit({
      admin,
      action: "denied",
      entityType: config.table,
      metadata: { resource, action: "delete" },
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id || (isSupabaseConfigured() && !isUuid(id))) {
    return NextResponse.json({ error: "Invalid record id." }, { status: 400 });
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.from(config.table).delete().eq("id", id);
    if (error) return dbErrorResponse(`admin-delete-${resource}`, error);

    await logAdminAudit({
      admin,
      action: "delete",
      entityType: config.table,
      entityId: id,
      metadata: { resource },
    });
    revalidateForResource(resource);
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
