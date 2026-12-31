import crypto from "crypto";
import { NextRequest } from "next/server";
import { createServiceSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";

// In-memory fallback strictly for local dev when Supabase isn't connected.
const devBuckets = new Map<string, { windowStart: number; count: number }>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "unknown";
}

export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createServiceSupabaseClient();
      const { data, error } = await supabase
        .schema("private")
        .rpc("check_rate_limit", {
          p_bucket_key: bucketKey,
          p_limit: limit,
          p_window_seconds: windowSeconds,
        });
      if (!error && typeof data === "boolean") {
        return data;
      }
    } catch {
      // Fall through to safe failure check below.
    }
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const entry = devBuckets.get(bucketKey);

  if (!entry || now - entry.windowStart >= windowMs) {
    devBuckets.set(bucketKey, { windowStart: now, count: 1 });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count += 1;
  return true;
}

export function isBotByTiming(startedAt?: number, minElapsedMs = 1200): boolean {
  if (!startedAt) return false;
  const elapsed = Date.now() - startedAt;
  return elapsed >= 0 && elapsed < minElapsedMs;
}

export async function verifyTurnstile(token?: string, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Turnstile not configured; rely on honeypot + timing + rate limiting.
    return true;
  }
  if (!token) return false;

  try {
    const form = new URLSearchParams();
    form.append("secret", secret);
    form.append("response", token);
    if (remoteIp && remoteIp !== "unknown") {
      form.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}

function getPdfSecret(): string {
  const configured = process.env.RESULT_PDF_SECRET;
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("RESULT_PDF_SECRET must be set in production.");
  }
  return "local-dev-only-result-pdf-signing-secret";
}

export function signResultPdfToken(resultId: string, ttlSeconds = 600): string {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${resultId}.${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getPdfSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyResultPdfToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [resultId, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!resultId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const payload = `${resultId}.${expStr}`;
  const expectedSig = crypto
    .createHmac("sha256", getPdfSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return resultId;
}

/**
 * Domain-separated HMAC token specifically for downloading official certificates.
 * A marksheet pdf_token cannot be replayed on /api/certificates/pdf.
 */
export function signCertificatePdfToken(resultId: string, ttlSeconds = 600): string {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `cert:${resultId}.${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getPdfSecret())
    .update(payload)
    .digest("base64url");
  return `${resultId}.${expiresAt}.${sig}`;
}

export function verifyCertificatePdfToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [resultId, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!resultId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const payload = `cert:${resultId}.${expStr}`;
  const expectedSig = crypto
    .createHmac("sha256", getPdfSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return resultId;
}
