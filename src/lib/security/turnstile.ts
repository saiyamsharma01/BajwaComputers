import "server-only";

export type TurnstileMode = "off" | "on" | "misconfigured";

export function getTurnstileMode(
  env: Record<string, string | undefined> = process.env
): TurnstileMode {
  const hasSecret = Boolean(env.TURNSTILE_SECRET_KEY);
  const hasSiteKey = Boolean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  if (hasSecret && hasSiteKey) return "on";
  if (!hasSecret && !hasSiteKey) return "off";
  return "misconfigured";
}

export type TurnstileFailureReason =
  | "missing-token"
  | "rejected"
  | "unavailable"
  | "misconfigured";

export type TurnstileResult =
  | { ok: true }
  | { ok: false; reason: TurnstileFailureReason };

let warnedMisconfigured = false;

export function turnstileErrorStatus(reason: TurnstileFailureReason): 403 | 503 {
  return reason === "missing-token" || reason === "rejected" ? 403 : 503;
}

export function turnstileErrorMessage(reason: TurnstileFailureReason): string {
  switch (reason) {
    case "missing-token":
      return "Please complete the human verification check and try again.";
    case "rejected":
      return "Human verification failed. Please refresh and try again.";
    case "unavailable":
      return "Human verification is temporarily unavailable. Please try again shortly.";
    case "misconfigured":
      return "Human verification is misconfigured on the server.";
  }
}

export interface TurnstileVerifyOptions {
  expectedAction?: string;
  expectedHostnames?: string[];
}

export async function verifyTurnstileWithReason(
  token: string | undefined,
  remoteIp?: string,
  options?: TurnstileVerifyOptions
): Promise<TurnstileResult> {
  const mode = getTurnstileMode();
  if (mode === "off") return { ok: true };

  if (mode === "misconfigured") {
    if (!warnedMisconfigured) {
      warnedMisconfigured = true;
      console.error(
        "[turnstile] Misconfigured: set both TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY, or neither."
      );
    }
    return { ok: false, reason: "misconfigured" };
  }

  if (!token) return { ok: false, reason: "missing-token" };

  try {
    const body = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY as string,
      response: token,
    });
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) return { ok: false, reason: "unavailable" };

    const data = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    if (data.success !== true) {
      return { ok: false, reason: "rejected" };
    }

    if (
      options?.expectedAction &&
      data.action &&
      data.action !== options.expectedAction
    ) {
      return { ok: false, reason: "rejected" };
    }

    if (options?.expectedHostnames && options.expectedHostnames.length > 0 && data.hostname) {
      const normalized = data.hostname.toLowerCase();
      const allowed = options.expectedHostnames.some(
        (h) => h.toLowerCase() === normalized
      );
      if (!allowed) {
        return { ok: false, reason: "rejected" };
      }
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
