export interface CertificateData {
  application_no: string;
  roll_no: string;
  diploma_title: string;
  student_name: string;
  guardian_name: string;
  resident_of: string;
  duration_months: string;
  course_name: string;
  from_date: string;
  to_date: string;
  issue_date: string;
  marks: string;
}

export interface CertFieldPlacement {
  key: keyof CertificateData;
  /** X position as percentage of page width (0..100). For align='center', this is the center X. */
  xPct: number;
  /** Baseline Y position as percentage from TOP edge (0..100). */
  yTopPct: number;
  /** Maximum box width as percentage of page width for auto-shrinking long text. */
  maxWidthPct: number;
  /** Base font size in A4 PDF points (595.28 x 841.89). */
  fontSize: number;
  align: "left" | "center";
  bold: boolean;
  /** RGB tuple 0..1 */
  color: [number, number, number];
  /** CSS hex equivalent for live HTML preview */
  hex: string;
  uppercase?: boolean;
}

export const A4_WIDTH = 595.28;
export const A4_HEIGHT = 841.89;

/**
 * Pixel-exact placements mapped directly onto Bajwa Computers' official certificate template.
 * Shared single source of truth for BOTH the live Admin Preview and the pdf-lib PDF output.
 */
export const CERT_FIELD_PLACEMENTS: CertFieldPlacement[] = [
  {
    key: "application_no",
    xPct: 27.6,
    yTopPct: 8.2,
    maxWidthPct: 14,
    fontSize: 10.5,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "roll_no",
    xPct: 72.5,
    yTopPct: 8.2,
    maxWidthPct: 16,
    fontSize: 10.5,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "diploma_title",
    xPct: 50,
    yTopPct: 44.6,
    maxWidthPct: 74,
    fontSize: 17.5,
    align: "center",
    bold: true,
    color: [0.76, 0.06, 0.06],
    hex: "#c20f0f",
    uppercase: true,
  },
  {
    key: "student_name",
    xPct: 45.8,
    yTopPct: 48.6,
    maxWidthPct: 44,
    fontSize: 12,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
    uppercase: true,
  },
  {
    key: "guardian_name",
    xPct: 43.2,
    yTopPct: 51.8,
    maxWidthPct: 46,
    fontSize: 12,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
    uppercase: true,
  },
  {
    key: "resident_of",
    xPct: 23.6,
    yTopPct: 55.1,
    maxWidthPct: 66,
    fontSize: 11.5,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "duration_months",
    xPct: 38.4,
    yTopPct: 58.3,
    maxWidthPct: 21,
    fontSize: 12,
    align: "center",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "course_name",
    xPct: 50,
    yTopPct: 61.5,
    maxWidthPct: 76,
    fontSize: 12.5,
    align: "center",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
    uppercase: true,
  },
  {
    key: "from_date",
    xPct: 53.0,
    yTopPct: 64.7,
    maxWidthPct: 21,
    fontSize: 11,
    align: "center",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "to_date",
    xPct: 78.6,
    yTopPct: 64.7,
    maxWidthPct: 20,
    fontSize: 11,
    align: "center",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "issue_date",
    xPct: 17.0,
    yTopPct: 79.7,
    maxWidthPct: 17,
    fontSize: 11,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
  {
    key: "marks",
    xPct: 77.6,
    yTopPct: 80.3,
    maxWidthPct: 15,
    fontSize: 11,
    align: "left",
    bold: true,
    color: [0.04, 0.14, 0.3],
    hex: "#0a244d",
  },
];

export function formatCertDate(raw?: string | null): string {
  if (!raw) return "";
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const [y, m, d] = s.slice(0, 10).split("-");
    return `${d}-${m}-${y}`;
  }
  return s;
}

export function extractMonthsLabel(duration?: string | null): string {
  if (!duration) return "06";
  const matches = duration.match(/\d+/g);
  if (!matches || matches.length === 0) return duration.trim();
  const last = matches[matches.length - 1];
  return last.padStart(2, "0");
}

export function formatCertMarks(
  percentage?: number | null,
  grade?: string | null,
  obtained?: number | null,
  total?: number | null
): string {
  const parts: string[] = [];
  if (typeof percentage === "number" && Number.isFinite(percentage) && percentage > 0) {
    parts.push(`${Number(percentage.toFixed(1))}%`);
  } else if (
    typeof obtained === "number" &&
    typeof total === "number" &&
    total > 0
  ) {
    parts.push(`${obtained}/${total}`);
  }
  if (grade && grade.trim()) {
    parts.push(`(${grade.trim()})`);
  }
  return parts.join(" ");
}
