import { NextRequest, NextResponse } from "next/server";
import { LOCAL_DEV_COOKIE } from "@/lib/security/admin-auth";
import { verifySameOrigin } from "@/lib/security/http";
import {
  createServerSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  const res = NextResponse.json({ ok: true });
  if (isLocalDevMode()) {
    res.cookies.delete(LOCAL_DEV_COOKIE);
  }
  return res;
}
