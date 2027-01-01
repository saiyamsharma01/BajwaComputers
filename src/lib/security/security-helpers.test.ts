import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import {
  detectImageMimeByMagicBytes,
  safeJsonLd,
  verifySameOrigin,
} from "@/lib/security/http";
import {
  signCertificatePdfToken,
  signResultPdfToken,
  verifyCertificatePdfToken,
  verifyResultPdfToken,
} from "@/lib/security/rate-limit";
import {
  employeeVerifySchema,
  enquirySchema,
  orderRequestSchema,
  resultLookupSchema,
} from "@/lib/security/validation";
import { safeHref } from "@/lib/utils";

describe("HMAC PDF tokens", () => {
  it("signs, verifies, and rejects tampering and expiry", () => {
    const token = signResultPdfToken("res-123", 60);
    expect(verifyResultPdfToken(token)).toBe("res-123");
    expect(verifyResultPdfToken(`${token}x`)).toBeNull();

    const expired = signResultPdfToken("res-123", -10);
    expect(verifyResultPdfToken(expired)).toBeNull();
  });

  it("enforces domain separation between marksheet and certificate tokens", () => {
    const resTok = signResultPdfToken("id-1", 60);
    const certTok = signCertificatePdfToken("id-1", 60);
    expect(verifyCertificatePdfToken(resTok)).toBeNull();
    expect(verifyResultPdfToken(certTok)).toBeNull();
    expect(verifyCertificatePdfToken(certTok)).toBe("id-1");
  });
});

describe("magic-byte image validation", () => {
  it("accepts valid PNG/JPEG/WebP and rejects SVG/HTML", () => {
    const png = Buffer.from(
      "89504e470d0a1a0a0000000d49484452",
      "hex"
    );
    const jpg = Buffer.from("ffd8ffe000104a4649460001", "hex");
    const webp = Buffer.concat([
      Buffer.from("RIFF"),
      Buffer.alloc(4),
      Buffer.from("WEBP"),
    ]);
    const svg = Buffer.from('<svg onload="alert(1)"></svg>');
    const html = Buffer.from("<html><script>alert(1)</script></html>");

    expect(detectImageMimeByMagicBytes(png)).toBe("image/png");
    expect(detectImageMimeByMagicBytes(jpg)).toBe("image/jpeg");
    expect(detectImageMimeByMagicBytes(webp)).toBe("image/webp");
    expect(detectImageMimeByMagicBytes(svg)).toBeNull();
    expect(detectImageMimeByMagicBytes(html)).toBeNull();
  });
});

describe("safeHref & safeJsonLd", () => {
  it("blocks dangerous URL schemes and escapes script breakouts", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,hi")).toBeNull();
    expect(safeHref("#")).toBeNull();
    expect(safeHref("/courses")).toBe("/courses");
    expect(safeHref("https://example.com")).toBe("https://example.com/");

    const json = safeJsonLd({ title: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("</script>");
    expect(json).toContain("\\u003c/script\\u003e");
  });
});

describe("verifySameOrigin CSRF protection", () => {
  it("allows same-origin and blocks cross-origin requests", () => {
    const same = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOrigin(same)).toBeNull();

    const evil = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://attacker.example",
      },
    });
    expect(verifySameOrigin(evil)?.status).toBe(403);
  });
});

describe("public Zod schemas", () => {
  it("validates enquiry, order, result lookup, and employee verify schemas", () => {
    expect(
      enquirySchema.safeParse({
        name: "Test User",
        phone: "9876543210",
        message: "I want to know about DCA batch timings.",
      }).success
    ).toBe(true);
    expect(
      enquirySchema.safeParse({ name: "X", phone: "1", message: "short" })
        .success
    ).toBe(false);

    expect(
      orderRequestSchema.safeParse({
        customer_name: "Buyer",
        customer_phone: "9876543210",
        shipping_address: "Main Road Batala Punjab",
        items: [{ product_id: "p1", quantity: 1 }],
      }).success
    ).toBe(true);
    expect(
      orderRequestSchema.safeParse({
        customer_name: "Buyer",
        customer_phone: "9876543210",
        shipping_address: "Main Road Batala Punjab",
        items: [],
      }).success
    ).toBe(false);

    expect(
      resultLookupSchema.safeParse({
        roll_number: "BC-2026-001",
        date_of_birth: "2004-05-10",
      }).success
    ).toBe(true);
    expect(
      resultLookupSchema.safeParse({
        roll_number: "BC-2026-001",
        date_of_birth: "10-05-2004",
      }).success
    ).toBe(false);

    expect(
      employeeVerifySchema.safeParse({ employee_id: "BC-EMP-001" }).success
    ).toBe(true);
    expect(employeeVerifySchema.safeParse({ employee_id: "x" }).success).toBe(
      false
    );
  });
});
