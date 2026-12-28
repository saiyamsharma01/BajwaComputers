/**
 * Automated security regression suite for local/staging verification ONLY.
 * Usage: BASE_URL=http://localhost:3099 ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/security-smoke.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3099";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.LOCAL_DEV_ADMIN_EMAIL || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.LOCAL_DEV_ADMIN_PASSWORD || "";

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log(`PASS  ${name}`);
  passed += 1;
}

await test("Security headers present on /", async () => {
  const res = await fetch(`${BASE}/`);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get("content-security-policy"), "missing CSP");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");
  assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.ok(res.headers.get("permissions-policy"), "missing Permissions-Policy");
  assert.equal(res.headers.get("x-powered-by"), null);
});

await test("CSRF blocks cross-origin mutations on public & admin APIs", async () => {
  for (const route of [
    "/api/enquiries",
    "/api/orders",
    "/api/check-result",
    "/api/verify-employee",
    "/api/admin/auth/login",
  ]) {
    const res = await fetch(`${BASE}${route}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://evil-attacker.example",
      },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 403, `${route} expected 403, got ${res.status}`);
  }
});

await test("Unauthenticated admin endpoints return 401", async () => {
  for (const [method, route] of [
    ["GET", "/api/admin/students"],
    ["GET", "/api/admin/results"],
    ["GET", "/api/admin/employees"],
    ["GET", "/api/admin/settings"],
    ["POST", "/api/admin/upload"],
    ["POST", "/api/admin/results/import-csv"],
  ]) {
    const res = await fetch(`${BASE}${route}`, { method });
    assert.equal(res.status, 401, `${method} ${route} expected 401, got ${res.status}`);
  }
});

await test("Forged PDF download token returns 403", async () => {
  const res = await fetch(`${BASE}/api/results/pdf?token=fake.9999999999.invalidsig`);
  assert.equal(res.status, 403);
});

await test("Enquiry rejects malformed payload (400)", async () => {
  const res = await fetch(`${BASE}/api/enquiries`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "X", phone: "1", message: "short" }),
  });
  assert.equal(res.status, 400);
});

if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const loginRes = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  assert.equal(loginRes.status, 200, "admin login failed");
  const cookie = loginRes.headers.get("set-cookie").split(";")[0];

  await test("Upload blocks SVG scriptable files (400)", async () => {
    const form = new FormData();
    form.append("bucket", "public-media");
    form.append(
      "file",
      new Blob(['<svg onload="alert(1)"></svg>'], { type: "image/svg+xml" }),
      "evil.svg"
    );
    const res = await fetch(`${BASE}/api/admin/upload`, {
      method: "POST",
      headers: { cookie },
      body: form,
    });
    assert.equal(res.status, 400);
  });

  await test("Upload blocks HTML disguised as PNG via magic bytes (400)", async () => {
    const form = new FormData();
    form.append("bucket", "public-media");
    form.append(
      "file",
      new Blob(["<html><script>alert(1)</script></html>"], { type: "image/png" }),
      "fake.png"
    );
    const res = await fetch(`${BASE}/api/admin/upload`, {
      method: "POST",
      headers: { cookie },
      body: form,
    });
    assert.equal(res.status, 400);
  });

  await test("Upload accepts genuine PNG and cleans up", async () => {
    // Minimal valid 1x1 PNG bytes
    const pngBytes = Buffer.from(
      "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c63f8cfc0f01f00050001ff89993d1d0000000049454e44ae426082",
      "hex"
    );
    const form = new FormData();
    form.append("bucket", "public-media");
    form.append("file", new Blob([pngBytes], { type: "image/png" }), "ok.png");
    const res = await fetch(`${BASE}/api/admin/upload`, {
      method: "POST",
      headers: { cookie },
      body: form,
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.ok(json.path && json.path.endsWith(".png"));
    const localFile = path.join(process.cwd(), "public", "uploads", json.path);
    if (fs.existsSync(localFile)) fs.unlinkSync(localFile);
  });

  await test("Settings rejects javascript: URL & unexpected fields (400)", async () => {
    const res1 = await fetch(`${BASE}/api/admin/settings`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ socials: { instagram: "javascript:alert(1)" } }),
    });
    assert.equal(res1.status, 400);

    const res2 = await fetch(`${BASE}/api/admin/settings`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ is_super_admin: true }),
    });
    assert.equal(res2.status, 400);
  });

  await test("Rate limit triggers HTTP 429 on repeated employee lookups", async () => {
    let saw429 = false;
    for (let i = 0; i < 18; i += 1) {
      const res = await fetch(`${BASE}/api/verify-employee`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ employee_id: `NONEXIST-${i}` }),
      });
      if (res.status === 429) {
        saw429 = true;
        break;
      }
    }
    assert.ok(saw429, "expected HTTP 429 rate limit");
  });
}

console.log(`\nALL ${passed} SECURITY REGRESSION CHECKS PASSED.`);
