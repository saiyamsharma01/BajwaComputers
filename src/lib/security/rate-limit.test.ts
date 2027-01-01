import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  buildResultIpRollKey,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

describe("rate-limit helpers (BC-008)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("builds combined ip+roll keys so one IP cannot lock out another IP", () => {
    const attacker = buildResultIpRollKey("1.1.1.1", "BC-2026-001");
    const student = buildResultIpRollKey("2.2.2.2", "bc-2026-001 ");
    expect(attacker).not.toBe(student);
    expect(attacker).toBe("result-ip-roll:1.1.1.1:bc-2026-001");
    expect(student).toBe("result-ip-roll:2.2.2.2:bc-2026-001");
  });

  it("returns 429 and 503 responses with Retry-After headers", async () => {
    const limited = rateLimitResponse({
      allowed: false,
      reason: "limited",
      retryAfterSeconds: 900,
    });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBe("900");

    const unavailable = rateLimitResponse({
      allowed: false,
      reason: "store-unavailable",
      retryAfterSeconds: 30,
    });
    expect(unavailable.status).toBe(503);
    expect(unavailable.headers.get("Retry-After")).toBe("30");
  });
});
