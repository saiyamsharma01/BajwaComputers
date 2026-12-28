import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  LOCAL_DEV_COOKIE,
  signLocalDevAdminCookie,
} from "@/lib/security/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  createServerSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const allowed = await checkRateLimit(`admin-login:${ip}`, 10, 900);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id, role, is_active")
        .eq("user_id", data.user.id)
        .eq("is_active", true)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: "This account is not authorized as an administrator." },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (isLocalDevMode()) {
      const expectedEmail = process.env.LOCAL_DEV_ADMIN_EMAIL || "";
      const expectedPassword = process.env.LOCAL_DEV_ADMIN_PASSWORD || "";
      if (
        !expectedEmail ||
        !expectedPassword ||
        email.toLowerCase() !== expectedEmail.toLowerCase() ||
        password !== expectedPassword
      ) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const res = NextResponse.json({ ok: true, mode: "local_dev" });
      res.cookies.set(LOCAL_DEV_COOKIE, signLocalDevAdminCookie(email), {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 12,
      });
      return res;
    }

    return NextResponse.json(
      { error: "Supabase Auth is not configured yet." },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
