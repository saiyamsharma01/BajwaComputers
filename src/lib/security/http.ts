import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * Safely serializes JSON-LD for <script type="application/ld+json">
 * preventing </script> breakout XSS even if DB text contains HTML angle brackets.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Blocks cross-origin CSRF mutations by validating the Origin header against
 * the request host (or NEXT_PUBLIC_SITE_URL) when present.
 */
export function verifySameOrigin(req: NextRequest): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser clients / same-origin form posts without Origin still pass
    // Referer check if Referer is supplied.
    const referer = req.headers.get("referer");
    if (!referer) return null;
    try {
      const refHost = new URL(referer).host;
      if (isAllowedHost(req, refHost)) return null;
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 }
      );
    } catch {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }
  }

  try {
    const originHost = new URL(origin).host;
    if (isAllowedHost(req, originHost)) return null;
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }
}

function isAllowedHost(req: NextRequest, candidateHost: string): boolean {
  const normalized = candidateHost.toLowerCase();
  const reqHost = (
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (reqHost && normalized === reqHost) return true;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      if (normalized === new URL(siteUrl).host.toLowerCase()) return true;
    } catch {
      // Ignore malformed env
    }
  }

  return false;
}

/**
 * Verifies raster image magic bytes on the server so spoofed MIME types
 * (e.g. HTML/JS/SVG renamed as .png) are strictly rejected.
 */
export type VerifiedImageMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif";

export function detectImageMimeByMagicBytes(
  buffer: Buffer
): VerifiedImageMime | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF????WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ISO BMFF ftyp box containing avif / avis / mif1
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }

  return null;
}

export function extForVerifiedMime(mime: VerifiedImageMime): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
  }
}

export function safeInternalError(
  context: string,
  error: unknown
): NextResponse {
  const reference = crypto.randomUUID().slice(0, 8);
  console.error(
    `[security:${context}]`,
    JSON.stringify({
      reference,
      code:
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code ?? "")
          : undefined,
      message: error instanceof Error ? error.message : "error",
    })
  );
  return NextResponse.json(
    {
      error: "Unable to process request right now. Please try again.",
      reference,
    },
    { status: 500 }
  );
}
