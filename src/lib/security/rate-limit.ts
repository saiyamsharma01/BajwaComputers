import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";

// In-memory fallback strictly for local dev when Supabase isn't connected.
const devBuckets = new Map<string, { windowStart: number; count: number }>();

export type RateLimitDecision =
  | { allowed: true }
  | { allowed: false; reason: "limited"; retryAfterSeconds: number }
  | { allowed: false; reason: "store-unavailable"; retryAfterSeconds: number };

export function buildResultIpRollKey(ip: string, rollNumber: string): string {
  return `result-ip-roll:${ip}:${rollNumber.trim().toLowerCase()}`;
}

export function rateLimitResponse(
  decision: Extract<RateLimitDecision, { allowed: false }>
): NextResponse {
  const status = decision.reason === "limited" ? 429 : 503;
  return NextResponse.json(
    {
      error:
        status === 429
          ? "Too many requests. Please try again later."
          : "Service temporarily unavailable. Please try again shortly.",
    },
    {
      status,
      headers: { "Retry-After": String(decision.retryAfterSeconds) },
    }
  );
}

/**
 * Resolves client IP using platform-trusted headers first.
 * On Vercel, x-real-ip and the first entry of x-forwarded-for are set by the edge proxy.
 */
export function getClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return "unknown";
}

function checkInMemory(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): RateLimitDecision {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const entry = devBuckets.get(bucketKey);

  if (!entry || now - entry.windowStart >= windowMs) {
    devBuckets.set(bucketKey, { windowStart: now, count: 1 });
    return { allowed: true };
  }

  if (entry.count >= limit) {
    return { allowed: false, reason: "limited", retryAfterSeconds: windowSeconds };
  }

  entry.count += 1;
  return { allowed: true };
}

export async function checkRateLimitDecision(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitDecision> {
  const isProduction = process.env.NODE_ENV === "production";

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
        return data
          ? { allowed: true }
          : {
              allowed: false,
              reason: "limited",
              retryAfterSeconds: windowSeconds,
            };
      }
      console.error("[rate-limit] RPC error", {
        code: error?.code ?? "unknown",
      });
      if (isProduction) {
        return {
          allowed: false,
          reason: "store-unavailable",
          retryAfterSeconds: 30,
        };
      }
    } catch {
      console.error("[rate-limit] store exception");
      if (isProduction) {
        return {
          allowed: false,
          reason: "store-unavailable",
          retryAfterSeconds: 30,
        };
      }
    }
  } else if (isProduction) {
    console.error("[rate-limit] store not configured in production");
    return {
      allowed: false,
      reason: "store-unavailable",
      retryAfterSeconds: 30,
    };
  }

  return checkInMemory(bucketKey, limit, windowSeconds);
}

export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const decision = await checkRateLimitDecision(bucketKey, limit, windowSeconds);
  return decision.allowed;
}

export function isBotByTiming(startedAt?: number, minElapsedMs = 1200): boolean {
  if (!startedAt) return false;
  const elapsed = Date.now() - startedAt;
  return elapsed >= 0 && elapsed < minElapsedMs;
}

export {
  getTurnstileMode,
  turnstileErrorMessage,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
} from "@/lib/security/turnstile";
import { verifyTurnstileWithReason } from "@/lib/security/turnstile";

export async function verifyTurnstile(
  token?: string,
  remoteIp?: string
): Promise<boolean> {
  const result = await verifyTurnstileWithReason(token, remoteIp);
  return result.ok;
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
