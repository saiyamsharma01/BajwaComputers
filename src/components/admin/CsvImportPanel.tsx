"use client";

import { CheckCircle2, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import Papa from "papaparse";
import { useState } from "react";

const SAMPLE_CSV = `roll_number,exam_name,exam_session,course_slug,subject,max_marks,obtained_marks,grade,result_status,certificate_number,issue_date,is_published
BC-2026-001,Final Assessment,2026-Q4,diploma-in-computer-application,Basic HTML,100,88,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,diploma-in-computer-application,Java,100,84,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,diploma-in-computer-application,Microsoft Excel,100,90,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,diploma-in-computer-application,MS Word,100,92,A+,pass,CERT-2026-001,2026-12-20,true
BC-2026-001,Final Assessment,2026-Q4,diploma-in-computer-application,WordPad,100,89,A+,pass,CERT-2026-001,2026-12-20,true`;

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
    <div className="border border-rule bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center bg-primary text-amber-300">
            <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="mono-index text-[10px] uppercase text-accent">
              Bulk Import
            </span>
            <h2 className="font-display text-xl text-primary">Upload Results via CSV</h2>
            <p className="text-sm text-muted">
              Match existing student{" "}
              <code className="bg-paper px-1.5 py-0.5 font-mono text-xs text-primary">
                roll_number
              </code>{" "}
              values. Totals and percentages calculate automatically.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="inline-flex min-h-[38px] items-center gap-2 border border-rule bg-paper-soft px-3.5 text-xs font-semibold uppercase tracking-wider text-primary hover:border-cobalt"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sample CSV</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-rule pt-5">
        <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-dashed border-cobalt bg-paper-soft px-4 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-paper">
          <Upload className="h-4 w-4 text-cobalt" aria-hidden="true" />
          <span>{fileName || "Choose CSV File"}</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="visually-hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0] || null);
              e.target.value = "";
            }}
          />
        </label>

        {rows.length > 0 && (
          <button
            type="button"
            disabled={uploading}
            onClick={submitImport}
            className="tap-press inline-flex min-h-[42px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt disabled:opacity-60"
          >
            {uploading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Import {rows.length} row(s)</span>
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto border border-rule">
          <table className="min-w-full divide-y divide-rule text-xs">
            <thead className="bg-paper-soft">
              <tr>
                <th className="mono-index px-3 py-2 text-left text-[10px] uppercase text-muted">Roll No</th>
                <th className="mono-index px-3 py-2 text-left text-[10px] uppercase text-muted">Exam</th>
                <th className="mono-index px-3 py-2 text-left text-[10px] uppercase text-muted">Subject</th>
                <th className="mono-index px-3 py-2 text-left text-[10px] uppercase text-muted">Marks</th>
                <th className="mono-index px-3 py-2 text-left text-[10px] uppercase text-muted">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule bg-white">
              {rows.slice(0, 6).map((r, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 font-mono">{r.roll_number}</td>
                  <td className="px-3 py-2">{r.exam_name}</td>
                  <td className="px-3 py-2">{r.subject}</td>
                  <td className="px-3 py-2 font-mono">
                    {r.obtained_marks} / {r.max_marks}
                  </td>
                  <td className="px-3 py-2 uppercase">{r.result_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 6 && (
            <p className="bg-paper-soft px-3 py-1.5 text-[11px] text-muted">
              Showing first 6 of {rows.length} rows
            </p>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 border border-red-300 bg-red-50 p-3 text-sm text-red-800">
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
        <div role="status" className="mt-4 border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{message}</span>
          </p>
          {missingStudents.length > 0 && (
            <p className="mt-1 text-xs text-amber-900">
              Skipped unknown roll numbers (create them in Students first):{" "}
              {missingStudents.join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
