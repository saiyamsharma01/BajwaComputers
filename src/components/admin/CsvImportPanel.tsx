"use client";

import { CheckCircle2, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import Papa from "papaparse";
import { useState } from "react";

const SAMPLE_CSV = `roll_number,exam_name,exam_session,course_slug,subject,max_marks,obtained_marks,grade,result_status,certificate_number,issue_date,is_published
BC-2026-001,Final Assessment,2026-Q4,computer-basics,MS Word,100,88,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,computer-basics,MS Excel,100,82,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,computer-basics,PowerPoint,100,90,A+,pass,CERT-2026-001,2026-12-20,true`;

export function CsvImportPanel({ onImported }: { onImported: () => void }) {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<{ row: number; message: string }[]>([]);
  const [missingStudents, setMissingStudents] = useState<string[]>([]);

  function downloadTemplate() {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "results-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFile(file: File | null) {
    setError(null);
    setMessage(null);
    setRowErrors([]);
    setMissingStudents([]);
    if (!file) return;
    setFileName(file.name);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        setRows(result.data || []);
      },
      error: (err) => {
        setError(`Could not parse CSV: ${err.message}`);
      },
    });
  }

  async function submitImport() {
    if (rows.length === 0) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    setRowErrors([]);
    setMissingStudents([]);
    try {
      const res = await fetch("/api/admin/results/import-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        imported?: number;
        missingStudents?: string[];
        error?: string;
        rowErrors?: { row: number; message: string }[];
      };

      if (!res.ok) {
        setError(json.error || "Import failed.");
        if (json.rowErrors) setRowErrors(json.rowErrors);
        return;
      }

      setMessage(`Successfully imported/updated ${json.imported ?? 0} result record(s).`);
      if (json.missingStudents && json.missingStudents.length > 0) {
        setMissingStudents(json.missingStudents);
      }
      setRows([]);
      setFileName("");
      onImported();
    } catch {
      setError("Network error while importing CSV.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
            <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Bulk CSV Upload</h2>
            <p className="text-sm text-slate-600">
              Upload subject-wise marks rows matching existing student{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">roll_number</code>{" "}
              values. Totals and percentages are calculated automatically.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sample CSV</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm font-medium text-primary ring-1 ring-slate-300 hover:bg-slate-100">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{fileName || "Choose CSV File"}</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="visually-hidden"
            onChange={(e) => handleFile(e.target.files?.[0] || null)}
          />
        </label>

        {rows.length > 0 && (
          <button
            type="button"
            disabled={uploading}
            onClick={submitImport}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {uploading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Import {rows.length} row(s)</span>
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-surface">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-slate-700">Roll No</th>
                <th className="px-3 py-2 text-left font-semibold text-slate-700">Exam</th>
                <th className="px-3 py-2 text-left font-semibold text-slate-700">Subject</th>
                <th className="px-3 py-2 text-left font-semibold text-slate-700">Marks</th>
                <th className="px-3 py-2 text-left font-semibold text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 6).map((r, i) => (
                <tr key={i}>
                  <td className="px-3 py-2">{r.roll_number}</td>
                  <td className="px-3 py-2">{r.exam_name}</td>
                  <td className="px-3 py-2">{r.subject}</td>
                  <td className="px-3 py-2">
                    {r.obtained_marks} / {r.max_marks}
                  </td>
                  <td className="px-3 py-2">{r.result_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 6 && (
            <p className="bg-surface px-3 py-1.5 text-[11px] text-slate-500">
              Showing first 6 of {rows.length} rows
            </p>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-semibold">{error}</p>
          {rowErrors.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-xs">
              {rowErrors.slice(0, 10).map((e, idx) => (
                <li key={idx}>
                  Row {e.row}: {e.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {message && (
        <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{message}</span>
          </p>
          {missingStudents.length > 0 && (
            <p className="mt-1 text-xs text-amber-800">
              Skipped unknown roll numbers (create them in Students first):{" "}
              {missingStudents.join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
