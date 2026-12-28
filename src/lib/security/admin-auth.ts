import crypto from "crypto";
import { cookies } from "next/headers";
import {
  createServerSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const LOCAL_DEV_COOKIE = "bc_dev_admin";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  fullName: string;
  role: "super_admin" | "editor";
  mode: "supabase" | "local_dev";
}

function devSessionSecret(): string {
  return process.env.RESULT_PDF_SECRET || "local-dev-admin-session-key-bajwa";
}

export function signLocalDevAdminCookie(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 12;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", devSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyLocalDevAdminCookie(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac("sha256", devSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("user_id, email, full_name, role, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) return null;

    return {
      userId: adminRow.user_id,
      email: adminRow.email,
      fullName: adminRow.full_name,
      role: adminRow.role as "super_admin" | "editor",
      mode: "supabase",
    };
  }

  if (isLocalDevMode()) {
    const cookieStore = await cookies();
    const verified = verifyLocalDevAdminCookie(cookieStore.get(LOCAL_DEV_COOKIE)?.value);
    if (!verified) return null;
    return {
      userId: "local-dev-admin",
      email: verified.email,
      fullName: "Local Administrator",
      role: "super_admin",
      mode: "local_dev",
    };
  }

  return null;
}
