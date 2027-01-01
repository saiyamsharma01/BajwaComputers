import { NextRequest, NextResponse } from "next/server";
import {
  createServiceSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { data, error } = await createServiceSupabaseClient().rpc(
    "purge_rate_limits"
  );
  if (error) {
    console.error("[cron] purge_rate_limits failed", { code: error.code });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
  return NextResponse.json({ deleted: data });
}
