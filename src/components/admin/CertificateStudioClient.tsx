"use client";

import {
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  Save,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  CERT_FIELD_PLACEMENTS,
  extractMonthsLabel,
  formatCertDate,
  formatCertMarks,
  type CertificateData,
} from "@/lib/certificates/layout";
import type { Course, ExamResult, Student } from "@/types/db";

interface StudioProps {
  students: Student[];
  courses: Course[];
  results: ExamResult[];
  brandName: string;
  siteUrl: string;
}

export function CertificateStudioClient({
  students,
  courses,
  results,
  brandName,
  siteUrl,
}: StudioProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id || ""
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    students[0]?.course_id || courses[0]?.id || ""
  );
  const [obtainedMarks, setObtainedMarks] = useState<number>(85);
  const [totalMarks, setTotalMarks] = useState<number>(100);
  const [grade, setGrade] = useState<string>("A+");
  const [examName, setExamName] = useState<string>("Final Diploma Exam");
  const [fromIso, setFromIso] = useState<string>(
    students[0]?.enrollment_date || todayIso
  );
  const [issueIso, setIssueIso] = useState<string>(todayIso);

  const [form, setForm] = useState<CertificateData>(() => {
    const st = students[0];
    const course = courses.find((c) => c.id === st?.course_id) || courses[0];
    const res = st
      ? results.find((r) => r.student_id === st.id && r.result_status === "pass")
      : undefined;
    return {
      application_no: res?.certificate_number || st?.roll_number || "",
      roll_no: st?.roll_number || "",
      diploma_title: course?.title || "COMPUTER APPLICATION",
      student_name: st?.full_name || "",
      guardian_name: st?.father_name || "",
      resident_of: st?.address || "",
      duration_months: extractMonthsLabel(course?.duration),
      course_name: course?.title || "",
      from_date: formatCertDate(st?.enrollment_date || todayIso),
      to_date: formatCertDate(res?.issue_date || todayIso),
      issue_date: formatCertDate(res?.issue_date || todayIso),
      marks: res
        ? formatCertMarks(
            Number(res.percentage),
            res.grade,
            Number(res.obtained_marks),
            Number(res.total_marks)
          )
        : "85% (A+)",
    };
  });

  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issuedToken, setIssuedToken] = useState<string | null>(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  function loadStudent(studentId: string) {
    setSelectedStudentId(studentId);
    setStatus(null);
    setError(null);
    setIssuedToken(null);

    const st = students.find((s) => s.id === studentId);
    if (!st) return;

    const latestRes = results
      .filter((r) => r.student_id === st.id)
      .sort((a, b) =>
        (b.issue_date || b.created_at).localeCompare(a.issue_date || a.created_at)
      )[0];

    const course =
      courses.find((c) => c.id === (latestRes?.course_id || st.course_id)) ||
      courses[0];

    setSelectedCourseId(course?.id || "");
    const obt = latestRes ? Number(latestRes.obtained_marks) : 85;
    const tot = latestRes ? Math.max(1, Number(latestRes.total_marks)) : 100;
    const grd = latestRes?.grade || st.grade || "A+";
    const fromVal = st.enrollment_date || todayIso;
    const issueVal = latestRes?.issue_date || todayIso;

    setObtainedMarks(obt);
    setTotalMarks(tot);
    setGrade(grd);
    setExamName(latestRes?.exam_name || "Final Diploma Exam");
    setFromIso(fromVal);
    setIssueIso(issueVal);

    setForm({
      application_no:
        st.certification_no ||
        latestRes?.certificate_number ||
        st.registration_no ||
        st.roll_number ||
        "",
      roll_no: st.roll_number || "",
      diploma_title: course?.title || "COMPUTER APPLICATION",
      student_name: st.full_name || "",
      guardian_name: st.father_name || "",
      resident_of: st.address || "",
      duration_months: extractMonthsLabel(st.course_duration || course?.duration),
      course_name: course?.title || "",
      from_date: formatCertDate(fromVal),
      to_date: formatCertDate(issueVal),
      issue_date: formatCertDate(issueVal),
      marks: formatCertMarks(
        tot > 0 ? Number(((obt / tot) * 100).toFixed(1)) : 0,
        grd,
        obt,
        tot
      ),
    });
  }

  function handleCourseChange(courseId: string) {
    setSelectedCourseId(courseId);
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    setForm((prev) => ({
      ...prev,
      diploma_title: course.title,
      course_name: course.title,
      duration_months: extractMonthsLabel(course.duration),
    }));
  }

  function syncMarks(nextObt: number, nextTot: number, nextGrade: string) {
    setObtainedMarks(nextObt);
    setTotalMarks(nextTot);
    setGrade(nextGrade);
    const pct = nextTot > 0 ? Number(((nextObt / nextTot) * 100).toFixed(1)) : 0;
    setForm((prev) => ({
      ...prev,
      marks: formatCertMarks(pct, nextGrade, nextObt, nextTot),
    }));
  }

  async function handleIssue() {
    if (!selectedStudentId) {
      setError("Please select a student first.");
      return;
    }
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/certificates/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: selectedStudentId,
          course_id: selectedCourseId || null,
          application_no: form.application_no || form.roll_no,
          guardian_name: form.guardian_name,
          resident_of: form.resident_of,
          from_date: fromIso || null,
          issue_date: issueIso || todayIso,
          exam_name: examName || "Final Diploma Exam",
          obtained_marks: obtainedMarks,
          total_marks: Math.max(1, totalMarks),
          grade,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        certificate_token?: string;
        error?: string;
      };
      if (!res.ok || !json.certificate_token) {
        setError(json.error || "Could not issue certificate.");
        return;
      }
      setIssuedToken(json.certificate_token);
      setStatus(
        "Certificate saved & published! Student can now download it anytime from /check-result using Roll No. + Date of Birth."
      );
    } catch {
      setError("Network error while saving certificate.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadPdf() {
    setDownloading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/certificates/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setError("Could not generate PDF.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeRoll = form.roll_no.replace(/[^a-zA-Z0-9_-]/g, "") || "student";
      a.download = `certificate-${safeRoll}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Network error generating PDF.");
    } finally {
      setDownloading(false);
    }
  }

  const shareWhatsAppUrl = selectedStudent?.phone
    ? `https://wa.me/${selectedStudent.phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
        `Hello ${selectedStudent.full_name}, your official ${brandName} certificate for ${form.course_name} is ready! Download it at ${siteUrl}/check-result using Roll No: ${form.roll_no} and your Date of Birth.`
      )}`
    : null;

  const inputCls =
    "min-h-[40px] border border-rule bg-paper-soft px-3 text-sm text-ink focus:border-cobalt focus:bg-white focus:outline-none";
  const labelCls = "mono-index text-[10px] uppercase text-ink";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
        <div>
          <span className="mono-index text-[10px] uppercase text-accent">
            Students &amp; Staff · Official Generator
          </span>
          <h1 className="font-display mt-1 text-3xl text-primary sm:text-4xl">
            Certificate Studio
          </h1>
          <p className="mt-1 text-sm text-muted">
            Select a student to auto-fill your official signed Bajwa Computers certificate, publish it for student self-download, or download print-ready PDF instantly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="tap-press inline-flex min-h-[42px] items-center gap-2 border border-primary bg-white px-4 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-paper-soft disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            disabled={saving || students.length === 0}
            onClick={handleIssue}
            className="tap-press inline-flex min-h-[42px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save &amp; Publish</span>
          </button>
        </div>
      </div>

      {students.length === 0 && (
        <div className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          Add at least one student in <strong>Students</strong> first — or type details below and click <strong>Download PDF</strong> right away.
        </div>
      )}

      {error && (
        <div role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {status && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-4 border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{status}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {issuedToken && (
              <a
                href={`/api/certificates/pdf?token=${encodeURIComponent(issuedToken)}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 bg-emerald-700 px-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified PDF</span>
              </a>
            )}
            {shareWhatsAppUrl && (
              <a
                href={shareWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-emerald-700 bg-white px-3.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left: Dynamic Student Form */}
        <div className="space-y-4 border border-rule bg-white p-5 xl:col-span-5">
          {students.length > 0 && (
            <div className="flex flex-col gap-1.5 border-b border-rule pb-4">
              <label htmlFor="cert-student" className={labelCls}>
                <Sparkles className="mr-1 inline h-3 w-3 text-accent" aria-hidden="true" />
                Auto-Fill From Student Record
              </label>
              <select
                id="cert-student"
                value={selectedStudentId}
                onChange={(e) => loadStudent(e.target.value)}
                className={`${inputCls} font-medium`}
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.roll_number} — {st.full_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className={labelCls}>Application No.</label>
              <input
                type="text"
                value={form.application_no}
                onChange={(e) => setForm((p) => ({ ...p, application_no: e.target.value }))}
                placeholder="BC-2026-0042"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelCls}>Roll No.</label>
              <input
                type="text"
                value={form.roll_no}
                onChange={(e) => setForm((p) => ({ ...p, roll_no: e.target.value }))}
                placeholder="BC-2026-001"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Course Preset</label>
              <select
                value={selectedCourseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className={inputCls}
              >
                <option value="">Custom course name</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.duration || "Flexible"})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Honours Diploma Heading (Red)</label>
              <input
                type="text"
                value={form.diploma_title}
                onChange={(e) => setForm((p) => ({ ...p, diploma_title: e.target.value }))}
                placeholder="COMPUTER APPLICATION"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Student Name</label>
              <input
                type="text"
                value={form.student_name}
                onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Son/Daughter/Wife of</label>
              <input
                type="text"
                value={form.guardian_name}
                onChange={(e) => setForm((p) => ({ ...p, guardian_name: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Resident Of (Address)</label>
              <input
                type="text"
                value={form.resident_of}
                onChange={(e) => setForm((p) => ({ ...p, resident_of: e.target.value }))}
                placeholder="Village / City, Batala"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Duration (Months)</label>
              <input
                type="text"
                value={form.duration_months}
                onChange={(e) => setForm((p) => ({ ...p, duration_months: e.target.value }))}
                placeholder="12"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Exam Title (DB)</label>
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={labelCls}>Full Course Name (Dotted Line)</label>
              <input
                type="text"
                value={form.course_name}
                onChange={(e) => setForm((p) => ({ ...p, course_name: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>From Date</label>
              <input
                type="date"
                value={fromIso}
                onChange={(e) => {
                  setFromIso(e.target.value);
                  setForm((p) => ({ ...p, from_date: formatCertDate(e.target.value) }));
                }}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>To / Issue Date</label>
              <input
                type="date"
                value={issueIso}
                onChange={(e) => {
                  setIssueIso(e.target.value);
                  const d = formatCertDate(e.target.value);
                  setForm((p) => ({ ...p, to_date: d, issue_date: d }));
                }}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Obtained Marks</label>
              <input
                type="number"
                min={0}
                value={obtainedMarks}
                onChange={(e) => syncMarks(Number(e.target.value) || 0, totalMarks, grade)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Max Marks</label>
              <input
                type="number"
                min={1}
                value={totalMarks}
                onChange={(e) =>
                  syncMarks(obtainedMarks, Math.max(1, Number(e.target.value) || 1), grade)
                }
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Grade</label>
              <input
                type="text"
                value={grade}
                onChange={(e) => syncMarks(obtainedMarks, totalMarks, e.target.value)}
                placeholder="A+"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={labelCls}>Printed Marks Text</label>
              <input
                type="text"
                value={form.marks}
                onChange={(e) => setForm((p) => ({ ...p, marks: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        {/* Right: Exact Real-Time Certificate Preview */}
        <div className="border border-rule bg-paper p-4 xl:sticky xl:top-6 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="mono-index text-[10px] uppercase text-muted">
              Live A4 Print Preview (Protected Admin Template)
            </span>
            <span className="mono-index text-[10px] uppercase text-cobalt">
              Exact PDF Alignment
            </span>
          </div>

          <div
            className="relative mx-auto w-full max-w-[640px] overflow-hidden border border-rule bg-white shadow-xl"
            style={{ aspectRatio: "595.28 / 841.89", containerType: "inline-size" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/api/admin/certificates/template"
              alt="Official Bajwa Computers certificate preview"
              className="h-full w-full select-none object-cover"
            />
            {CERT_FIELD_PLACEMENTS.map((field) => {
              const raw = String(form[field.key] ?? "");
              const text = field.uppercase ? raw.toUpperCase() : raw;
              if (!text) return null;
              // Scale font size proportionally with container width (cqw!)
              const fontSizeCqw = (field.fontSize / 595.28) * 100;
              return (
                <span
                  key={field.key}
                  style={{
                    position: "absolute",
                    left: `${field.xPct}%`,
                    top: `${field.yTopPct}%`,
                    maxWidth: `${field.maxWidthPct}%`,
                    transform:
                      field.align === "center"
                        ? "translate(-50%, -82%)"
                        : "translate(0, -82%)",
                    fontSize: `${fontSizeCqw}cqw`,
                    fontWeight: field.bold ? 700 : 400,
                    color: field.hex,
                    fontFamily: "Helvetica, Arial, sans-serif",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    lineHeight: 1,
                    pointerEvents: "none",
                  }}
                >
                  {text}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
