import { describe, expect, it } from "vitest";
import {
  computeMarksSummary,
  extractSubjectsFromCourse,
  sanitizePdfText,
  suggestGrade,
} from "@/lib/courses/subjects";

describe("course subjects & marksheet helpers", () => {
  it("extracts unique ordered subjects from syllabus modules", () => {
    const subjects = extractSubjectsFromCourse({
      title: "Diploma in Computer Application",
      syllabus: [
        { module: "Subject 01", title: "Basic HTML", topics: ["Tags"] },
        { module: "Subject 02", title: "Java", topics: ["OOP"] },
        { module: "Subject 03", title: "  java  ", topics: ["Duplicate"] },
        { module: "Subject 04", title: "Microsoft Excel", topics: ["Formulas"] },
        { module: "Subject 05", title: "MS Word", topics: ["Docs"] },
        { module: "Subject 06", title: "WordPad", topics: ["Basics"] },
      ],
    });
    expect(subjects).toEqual([
      "Basic HTML",
      "Java",
      "Microsoft Excel",
      "MS Word",
      "WordPad",
    ]);
  });

  it("falls back to course title when syllabus is empty", () => {
    expect(
      extractSubjectsFromCourse({ title: "Java", syllabus: [] })
    ).toEqual(["Java"]);
  });

  it("computes totals, percentage, grade, and pass/reappear accurately", () => {
    const passSummary = computeMarksSummary([
      { subject: "Basic HTML", max_marks: 100, obtained_marks: 88 },
      { subject: "Java", max_marks: 100, obtained_marks: 82 },
      { subject: "Microsoft Excel", max_marks: 100, obtained_marks: 90 },
    ]);
    expect(passSummary.totalMax).toBe(300);
    expect(passSummary.totalObtained).toBe(260);
    expect(passSummary.percentage).toBe(86.67);
    expect(passSummary.suggestedGrade).toBe("A+");
    expect(passSummary.suggestedStatus).toBe("pass");
    expect(passSummary.hasInvalidRow).toBe(false);

    const reappearSummary = computeMarksSummary([
      { subject: "MS Word", max_marks: 100, obtained_marks: 85 },
      { subject: "Java", max_marks: 100, obtained_marks: 25 },
    ]);
    expect(reappearSummary.hasFailedSubject).toBe(true);
    expect(reappearSummary.suggestedStatus).toBe("reappear");

    const invalidSummary = computeMarksSummary([
      { subject: "ASP", max_marks: 100, obtained_marks: 120 },
    ]);
    expect(invalidSummary.hasInvalidRow).toBe(true);
  });

  it("maps grade thresholds and sanitizes WinAnsi PDF text", () => {
    expect(suggestGrade(85)).toBe("A+");
    expect(suggestGrade(75)).toBe("A");
    expect(suggestGrade(60)).toBe("B");
    expect(suggestGrade(50)).toBe("C");
    expect(suggestGrade(33)).toBe("D");
    expect(suggestGrade(32.9)).toBe("F");

    expect(sanitizePdfText("Basic — C++ • “Test”")).toBe('Basic - C++ * "Test"');
    expect(sanitizePdfText("ਪੰਜਾਬੀ", "Punjabi")).toBe("Punjabi");
  });
});
