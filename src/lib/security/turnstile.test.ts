import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getTurnstileMode,
  turnstileErrorStatus,
  verifyTurnstileWithReason,
} from "@/lib/security/turnstile";

describe("turnstile mode and verification", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("detects off, on, and misconfigured modes", () => {
    expect(getTurnstileMode({})).toBe("off");
    expect(
      getTurnstileMode({
        TURNSTILE_SECRET_KEY: "secret",
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site",
      })
    ).toBe("on");
    expect(getTurnstileMode({ TURNSTILE_SECRET_KEY: "secret" })).toBe(
      "misconfigured"
    );
    expect(getTurnstileMode({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site" })).toBe(
      "misconfigured"
    );
  });

  it("passes when mode is off without calling fetch", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await verifyTurnstileWithReason(undefined);
    expect(result).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("fails closed with misconfigured when only one key is set", async () => {
    process.env.TURNSTILE_SECRET_KEY = "only-secret";
    const result = await verifyTurnstileWithReason("some-token");
    expect(result).toEqual({ ok: false, reason: "misconfigured" });
    expect(turnstileErrorStatus("misconfigured")).toBe(503);
  });

  it("rejects missing token when mode is on", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    const result = await verifyTurnstileWithReason(undefined);
    expect(result).toEqual({ ok: false, reason: "missing-token" });
    expect(turnstileErrorStatus("missing-token")).toBe(403);
  });

  it("accepts token when Cloudflare returns success=true", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          action: "enquiry",
          hostname: "www.bajwacomputers.in",
        }),
        { status: 200 }
      )
    );
    const result = await verifyTurnstileWithReason("valid-token", "1.2.3.4", {
      expectedAction: "enquiry",
      expectedHostnames: ["www.bajwacomputers.in"],
    });
    expect(result).toEqual({ ok: true });
  });

  it("rejects token when Cloudflare action or hostname does not match", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ success: true, action: "order" }),
        { status: 200 }
      )
    );
    expect(
      await verifyTurnstileWithReason("valid-token", "1.2.3.4", {
        expectedAction: "enquiry",
      })
    ).toEqual({ ok: false, reason: "rejected" });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          action: "enquiry",
          hostname: "evil.example",
        }),
        { status: 200 }
      )
    );
    expect(
      await verifyTurnstileWithReason("valid-token", "1.2.3.4", {
        expectedAction: "enquiry",
        expectedHostnames: ["www.bajwacomputers.in"],
      })
    ).toEqual({ ok: false, reason: "rejected" });
  });

  it("rejects token when Cloudflare returns success=false", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: false }), { status: 200 })
    );
    const result = await verifyTurnstileWithReason("bad-token");
    expect(result).toEqual({ ok: false, reason: "rejected" });
    expect(turnstileErrorStatus("rejected")).toBe(403);
  });

  it("fails closed with unavailable on network error or non-2xx", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("timeout"));
    expect(await verifyTurnstileWithReason("tok")).toEqual({
      ok: false,
      reason: "unavailable",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("bad gateway", { status: 502 })
    );
    expect(await verifyTurnstileWithReason("tok")).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(turnstileErrorStatus("unavailable")).toBe(503);
  });
});
