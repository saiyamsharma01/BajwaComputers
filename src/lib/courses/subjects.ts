import type { Course, ResultStatus, ResultSubjectMark } from "@/types/db";

/**
 * Derive exam subjects dynamically from a course's DB-managed syllabus modules.
 * Admin changes in /admin/courses immediately flow into /admin/results & marksheets.
 */
export function extractSubjectsFromCourse(
  course: Pick<Course, "title" | "syllabus"> | { title?: string | null; syllabus?: unknown }
): string[] {
  const seen = new Set<string>();
  const subjects: string[] = [];

  if (Array.isArray(course.syllabus)) {
    for (const item of course.syllabus) {
      if (!item || typeof item !== "object") continue;
      const title = String((item as { title?: unknown }).title || "").trim();
      if (!title) continue;
      const key = title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      subjects.push(title);
    }
  }

  if (subjects.length === 0 && course.title?.trim()) {
    subjects.push(course.title.trim());
  }

  return subjects;
}

export function suggestGrade(percentage: number): string {
  if (percentage >= 85) return "A+";
  if (percentage >= 75) return "A";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 33) return "D";
  return "F";
}

export function computeMarksSummary(marks: ResultSubjectMark[]): {
  totalMax: number;
  totalObtained: number;
  percentage: number;
  suggestedGrade: string;
  suggestedStatus: ResultStatus;
  hasInvalidRow: boolean;
  hasFailedSubject: boolean;
} {
  let totalMax = 0;
  let totalObtained = 0;
  let hasInvalidRow = false;
  let hasFailedSubject = false;

  for (const row of marks) {
    const max = Number(row.max_marks) || 0;
    const obt = Number(row.obtained_marks) || 0;
    if (max <= 0 || obt < 0 || obt > max) {
      hasInvalidRow = true;
    } else if ((obt / max) * 100 < 33) {
      hasFailedSubject = true;
    }
    totalMax += Math.max(0, max);
    totalObtained += Math.max(0, obt);
  }

  const percentage =
    totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;

  return {
    totalMax,
    totalObtained,
    percentage,
    suggestedGrade: totalMax > 0 ? suggestGrade(percentage) : "",
    suggestedStatus:
      totalMax === 0
        ? "pending"
        : hasFailedSubject || percentage < 33
        ? "reappear"
        : "pass",
    hasInvalidRow,
    hasFailedSubject,
  };
}

/**
 * Strip unsupported Unicode characters before passing text to pdf-lib StandardFonts (WinAnsi).
 */
export function sanitizePdfText(value: unknown, fallback = "-"): string {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  const normalized = raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
  return normalized || fallback;
}
