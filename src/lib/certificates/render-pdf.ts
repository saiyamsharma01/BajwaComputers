import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  A4_HEIGHT,
  A4_WIDTH,
  CERT_FIELD_PLACEMENTS,
  type CertificateData,
} from "@/lib/certificates/layout";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "src",
  "assets",
  "templates",
  "bajwa-certificate-bg.jpg"
);

/**
 * Strips unsupported non-WinAnsi characters so pdf-lib standard fonts never throw.
 */
function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

let cachedTemplateBytes: Buffer | null = null;

export function readCertificateTemplateBytes(): Buffer {
  if (!cachedTemplateBytes) {
    cachedTemplateBytes = fs.readFileSync(TEMPLATE_PATH);
  }
  return cachedTemplateBytes;
}

export async function renderCertificatePdf(
  data: CertificateData
): Promise<Uint8Array> {
  const bgBytes = readCertificateTemplateBytes();
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Certificate - ${data.student_name || data.roll_no}`);
  pdfDoc.setAuthor("Bajwa Computers");
  pdfDoc.setSubject("Official Course Completion Certificate");

  const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  const bgImage = await pdfDoc.embedJpg(bgBytes);
  page.drawImage(bgImage, {
    x: 0,
    y: 0,
    width: A4_WIDTH,
    height: A4_HEIGHT,
  });

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  for (const field of CERT_FIELD_PLACEMENTS) {
    const rawVal = String(data[field.key] ?? "");
    const clean = sanitizePdfText(
      field.uppercase ? rawVal.toUpperCase() : rawVal
    );
    if (!clean) continue;

    const font = field.bold ? fontBold : fontRegular;
    const maxWidth = (field.maxWidthPct / 100) * A4_WIDTH;
    let size = field.fontSize;

    // Auto-shrink smoothly so long names/addresses/courses never overflow the golden border
    while (size > 6.5 && font.widthOfTextAtSize(clean, size) > maxWidth) {
      size -= 0.4;
    }

    const textWidth = font.widthOfTextAtSize(clean, size);
    const baseX = (field.xPct / 100) * A4_WIDTH;
    const x = field.align === "center" ? baseX - textWidth / 2 : baseX;
    const y = A4_HEIGHT * (1 - field.yTopPct / 100);

    page.drawText(clean, {
      x,
      y,
      size,
      font,
      color: rgb(field.color[0], field.color[1], field.color[2]),
    });
  }

  return pdfDoc.save();
}
