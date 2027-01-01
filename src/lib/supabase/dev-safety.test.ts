import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isLocalDevMode } from "@/lib/supabase/server";

describe("local dev mode production guard", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.LOCAL_DEV_MODE = "true";
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("allows local dev mode only outside production", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    delete process.env.VERCEL_ENV;
    expect(isLocalDevMode()).toBe(true);
  });

  it("blocks local dev mode when NODE_ENV is production", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.VERCEL_ENV;
    expect(isLocalDevMode()).toBe(false);
  });

  it("blocks local dev mode when VERCEL_ENV is production", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    process.env.VERCEL_ENV = "production";
    expect(isLocalDevMode()).toBe(false);
  });
});
