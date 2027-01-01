import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimitDecision,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";
import { isLocalDevMode, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const decision = await checkRateLimitDecision(`health:${ip}`, 60, 60);
  if (!decision.allowed && decision.reason === "limited") {
    return rateLimitResponse(decision);
  }

  if (!isSupabaseConfigured()) {
    if (isLocalDevMode()) {
      return NextResponse.json({ status: "ok", mode: "local_dev" });
    }
    return NextResponse.json({ status: "degraded" }, { status: 503 });
  }

  try {
    const supabase = createPublicSupabaseClient();
    const result = await Promise.race([
      supabase.from("site_settings").select("id").limit(1),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 3000)
      ),
    ]);
    if (result.error) {
      return NextResponse.json({ status: "error" }, { status: 503 });
    }
    return NextResponse.json({ status: "ok" });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}
