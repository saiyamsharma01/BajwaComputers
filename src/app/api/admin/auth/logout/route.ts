import { NextResponse } from "next/server";
import { LOCAL_DEV_COOKIE } from "@/lib/security/admin-auth";
import {
  createServerSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST() {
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
