import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as cronPurge } from "@/app/api/cron/purge-rate-limits/route";
import { onRequestError } from "@/instrumentation";

describe("Phase 3 observability & cron", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.CRON_SECRET;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("cron route returns 500 when CRON_SECRET is unset and 401 when wrong", async () => {
    const reqNoAuth = new NextRequest(
      "http://localhost:3000/api/cron/purge-rate-limits"
    );
    expect((await cronPurge(reqNoAuth)).status).toBe(500);

    process.env.CRON_SECRET = "super-secret-cron-token";
    const reqWrong = new NextRequest(
      "http://localhost:3000/api/cron/purge-rate-limits",
      { headers: { authorization: "Bearer wrong" } }
    );
    expect((await cronPurge(reqWrong)).status).toBe(401);
  });

  it("instrumentation onRequestError emits valid JSON without query strings", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = Object.assign(new Error("boom"), { digest: "DIG-123" });
    await onRequestError(
      err,
      { path: "/check-result?secret=abc", method: "POST" },
      {
        routerKind: "App Router",
        routePath: "/check-result",
        routeType: "route",
      }
    );
    expect(spy).toHaveBeenCalledTimes(1);
    const logged = String(spy.mock.calls[0][0]);
    const parsed = JSON.parse(logged) as Record<string, unknown>;
    expect(parsed.digest).toBe("DIG-123");
    expect(parsed.path).toBe("/check-result");
    expect(logged).not.toContain("secret=abc");
  });
});
