import { appendLocalAudit, readLocalDb, writeLocalDb } from "@/lib/db/local-store";
import type { AuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function logAdminAudit(params: {
  admin: AuthenticatedAdmin;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const { admin, action, entityType, entityId = null, metadata = {} } = params;

  try {
    if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceSupabaseClient();
      await supabase.from("audit_logs").insert({
        admin_user_id: admin.userId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        metadata,
      });
      return;
    }

    if (isLocalDevMode()) {
      const db = readLocalDb();
      appendLocalAudit(db, action, entityType, entityId, metadata);
      writeLocalDb(db);
    }
  } catch {
    // Audit logging must not crash the primary request response path.
    console.error("[audit-log] failed", { action, entityType });
  }
}
