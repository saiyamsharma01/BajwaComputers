"use client";

import { Download, Loader2, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { PublicResultLookup } from "@/types/db";

export function ResultCheckerClient() {
  const [rollNumber, setRollNumber] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicResultLookup | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/check-result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roll_number: rollNumber,
          date_of_birth: dob,
          website: String(fd.get("website") || ""),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        result?: PublicResultLookup;
        error?: string;
      };
      if (!res.ok || !json.result) {
        setError(json.error || "Result not found.");
        return;
      }
      setResult(json.result);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <search>
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="visually-hidden" aria-hidden="true">
            <label htmlFor="res-website">Website</label>
            <input id="res-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roll-number" className="text-sm font-medium text-ink">
                Roll Number <span className="text-red-600">*</span>
              </label>
              <input
                id="roll-number"
                name="roll_number"
                type="text"
                required
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="e.g. BC-2026-001"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="min-h-[48px] rounded-lg border border-slate-300 px-3.5 text-base text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="dob" className="text-sm font-medium text-ink">
                Date of Birth <span className="text-red-600">*</span>
              </label>
              <input
                id="dob"
                name="date_of_birth"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="min-h-[48px] rounded-lg border border-slate-300 px-3.5 text-base text-ink focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Protected with rate limiting and exact DOB verification.</span>
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{loading ? "Searching..." : "Check Result"}</span>
            </button>
          </div>
        </form>
      </search>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {result && (
        <article
          aria-live="polite"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 bg-primary px-6 py-5 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Verified Result
              </p>
              <h2 className="mt-1 font-serif text-2xl">{result.student_name}</h2>
              <p className="text-sm text-slate-200">
                Roll No: <strong>{result.roll_number}</strong>
                {result.course_title ? ` • ${result.course_title}` : ""}
              </p>
            </div>
            {result.pdf_token && (
              <a
                href={`/api/results/pdf?token=${encodeURIComponent(result.pdf_token)}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PDF</span>
              </a>
            )}
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-start gap-6">
              {result.photo_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={result.photo_url}
                  alt={result.student_name}
                  className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                />
              )}
              <dl className="grid flex-1 grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Father / Guardian</dt>
                  <dd className="mt-0.5 font-medium text-ink">{result.father_name || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Exam</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {result.exam_name} {result.exam_session ? `(${result.exam_session})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Certificate No.</dt>
                  <dd className="mt-0.5 font-medium text-ink">{result.certificate_number || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Issue Date</dt>
                  <dd className="mt-0.5 font-medium text-ink">{result.issue_date || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Grade</dt>
                  <dd className="mt-0.5 font-bold text-primary">{result.grade || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Status</dt>
                  <dd className="mt-0.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        result.result_status === "pass"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {result.result_status}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-surface">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-600">Subject</th>
                    <th className="px-4 py-3 text-right text-xs font-bold uppercase text-slate-600">Max Marks</th>
                    <th className="px-4 py-3 text-right text-xs font-bold uppercase text-slate-600">Obtained</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.marks.map((m, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-medium text-ink">{m.subject}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{m.max_marks}</td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">{m.obtained_marks}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-surface font-bold text-primary">
                  <tr>
                    <td className="px-4 py-3">Total ({result.percentage}%)</td>
                    <td className="px-4 py-3 text-right">{result.total_marks}</td>
                    <td className="px-4 py-3 text-right">{result.obtained_marks}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
