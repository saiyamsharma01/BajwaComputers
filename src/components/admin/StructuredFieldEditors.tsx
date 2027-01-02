"use client";

import { Loader2, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { computeMarksSummary } from "@/lib/courses/subjects";
import type { ResultStatus } from "@/types/db";

interface SyllabusModule {
  module: string;
  title: string;
  topics: string[];
}

interface MarkRow {
  subject: string;
  max_marks: number;
  obtained_marks: number;
}

export function StringListEditor({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const items = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-2 border border-rule bg-paper-soft p-3">
      {items.length === 0 && (
        <p className="text-xs text-muted">No highlights added yet.</p>
      )}
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <input
            type="text"
            value={item}
            onChange={(e) => {
              const next = [...items];
              next[idx] = e.target.value;
              onChange(next);
            }}
            placeholder="e.g. Hands-on Smart Lab+ practice"
            className="min-h-[38px] flex-1 border border-rule bg-white px-3 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            aria-label="Remove highlight"
            className="grid h-[38px] w-[38px] shrink-0 place-items-center border border-rule bg-white text-muted hover:border-red-300 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="inline-flex min-h-[34px] items-center gap-1.5 border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Add Highlight</span>
      </button>
    </div>
  );
}

export function SyllabusEditor({
  value,
  onChange,
}: {
  value: SyllabusModule[];
  onChange: (next: SyllabusModule[]) => void;
}) {
  const modules = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-3 border border-rule bg-paper-soft p-3">
      {modules.length === 0 && (
        <p className="text-xs text-muted">No syllabus modules added yet.</p>
      )}
      {modules.map((mod, idx) => (
        <div key={idx} className="space-y-2 border border-rule bg-white p-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={mod.module || ""}
              onChange={(e) => {
                const next = [...modules];
                next[idx] = { ...mod, module: e.target.value };
                onChange(next);
              }}
              placeholder="Module 1"
              className="min-h-[36px] w-28 border border-rule px-2.5 text-xs font-semibold text-primary focus:border-cobalt focus:outline-none"
            />
            <input
              type="text"
              value={mod.title || ""}
              onChange={(e) => {
                const next = [...modules];
                next[idx] = { ...mod, title: e.target.value };
                onChange(next);
              }}
              placeholder="Module Title"
              className="min-h-[36px] flex-1 border border-rule px-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onChange(modules.filter((_, i) => i !== idx))}
              aria-label="Remove module"
              className="grid h-[36px] w-[36px] shrink-0 place-items-center border border-rule text-muted hover:border-red-300 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <textarea
            rows={2}
            value={Array.isArray(mod.topics) ? mod.topics.join("\n") : ""}
            onChange={(e) => {
              const next = [...modules];
              next[idx] = {
                ...mod,
                topics: e.target.value.split("\n"),
              };
              onChange(next);
            }}
            placeholder="One topic per line..."
            className="w-full border border-rule px-2.5 py-2 text-xs text-ink focus:border-cobalt focus:outline-none"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...modules,
            { module: `Module ${modules.length + 1}`, title: "", topics: [] },
          ])
        }
        className="inline-flex min-h-[34px] items-center gap-1.5 border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Add Module</span>
      </button>
    </div>
  );
}

export function MarksEditor({
  value,
  onChange,
  courseSubjects,
  onLoadCourseSubjects,
  onApplySummary,
}: {
  value: MarkRow[];
  onChange: (next: MarkRow[]) => void;
  courseSubjects?: string[];
  onLoadCourseSubjects?: () => void;
  onApplySummary?: (grade: string, status: ResultStatus) => void;
}) {
  const rows = Array.isArray(value) ? value : [];
  const summary = computeMarksSummary(rows);

  return (
    <div className="space-y-2.5 border border-rule bg-paper-soft p-3">
      {courseSubjects && courseSubjects.length > 0 && onLoadCourseSubjects && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2.5">
          <span className="mono-index text-[10px] uppercase text-muted">
            {courseSubjects.length} course subject
            {courseSubjects.length === 1 ? "" : "s"} linked
          </span>
          <button
            type="button"
            onClick={onLoadCourseSubjects}
            className="inline-flex min-h-[30px] items-center gap-1.5 bg-cobalt px-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-primary"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Load Course Subjects</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-12 gap-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
        <span className="col-span-5">Subject</span>
        <span className="col-span-2">Max</span>
        <span className="col-span-2">Obtained</span>
        <span className="col-span-2 text-right">Status</span>
        <span className="col-span-1" />
      </div>

      {rows.length === 0 && (
        <p className="py-2 text-xs text-muted">
          No subjects added yet. Pick a course or click Add Subject.
        </p>
      )}

      {rows.map((row, idx) => {
        const max = Number(row.max_marks) || 0;
        const obt = Number(row.obtained_marks) || 0;
        const invalid = max <= 0 || obt < 0 || obt > max;
        const rowPct = max > 0 ? (obt / max) * 100 : 0;
        const passed = !invalid && rowPct >= 33;

        return (
          <div key={idx} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              value={row.subject || ""}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...row, subject: e.target.value };
                onChange(next);
              }}
              placeholder="e.g. Microsoft Excel"
              className="col-span-5 min-h-[36px] border border-rule bg-white px-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
            />
            <input
              type="number"
              min={1}
              value={row.max_marks ?? 100}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...row, max_marks: Number(e.target.value) || 0 };
                onChange(next);
              }}
              className={`col-span-2 min-h-[36px] border bg-white px-2 text-sm text-ink focus:border-cobalt focus:outline-none ${
                max <= 0 ? "border-red-400" : "border-rule"
              }`}
            />
            <input
              type="number"
              min={0}
              value={row.obtained_marks ?? 0}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...row, obtained_marks: Number(e.target.value) || 0 };
                onChange(next);
              }}
              className={`col-span-2 min-h-[36px] border bg-white px-2 text-sm text-ink focus:border-cobalt focus:outline-none ${
                invalid ? "border-red-400 bg-red-50 text-red-800" : "border-rule"
              }`}
            />
            <span
              className={`mono-index col-span-2 text-right text-[10px] font-semibold uppercase ${
                invalid
                  ? "text-red-600"
                  : passed
                  ? "text-emerald-700"
                  : "text-amber-700"
              }`}
            >
              {invalid ? "Invalid" : `${Math.round(rowPct)}% ${passed ? "Pass" : "Fail"}`}
            </span>
            <button
              type="button"
              onClick={() => onChange(rows.filter((_, i) => i !== idx))}
              aria-label="Remove subject"
              className="col-span-1 grid h-[36px] place-items-center text-muted hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}

      {summary.hasInvalidRow && (
        <p className="border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-700">
          Check marks: Obtained marks must be between 0 and Max marks, and Max marks must be greater than 0.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 hairline-t">
        <button
          type="button"
          onClick={() =>
            onChange([...rows, { subject: "", max_marks: 100, obtained_marks: 0 }])
          }
          className="inline-flex min-h-[34px] items-center gap-1.5 border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Subject</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <p className="mono-index text-[11px] text-primary">
            Total: <strong>{summary.totalObtained}</strong> / {summary.totalMax} (
            {summary.percentage.toFixed(2)}%)
            {summary.suggestedGrade ? ` · Grade ${summary.suggestedGrade}` : ""}
          </p>
          {onApplySummary &&
            summary.totalMax > 0 &&
            (summary.suggestedStatus === "pass" ||
              summary.suggestedStatus === "reappear") && (
              <button
                type="button"
                onClick={() =>
                  onApplySummary(summary.suggestedGrade, summary.suggestedStatus)
                }
                className="mono-index border border-emerald-600 bg-emerald-50 px-2 py-1 text-[10px] font-semibold uppercase text-emerald-800 hover:bg-emerald-600 hover:text-white"
              >
                Apply {summary.suggestedGrade} / {summary.suggestedStatus}
              </button>
            )}
        </div>
      </div>
    </div>
  );
}

export function ImageListEditor({
  value,
  uploading,
  onUpload,
  onChange,
}: {
  value: string[];
  uploading: boolean;
  onUpload: (file: File | null) => void;
  onChange: (next: string[]) => void;
}) {
  const urls = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-3 border border-rule bg-paper-soft p-3">
      <div className="flex items-center justify-between">
        <span className="mono-index text-[10px] uppercase text-muted">
          Target Frame: 1:1 Square (900 × 900 px)
        </span>
      </div>
      {urls.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {urls.map((url, idx) => (
            <div key={`${url}-${idx}`} className="group relative aspect-square border border-rule bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Product image ${idx + 1}`}
                className="h-full w-full object-contain"
              />
              <button
                type="button"
                onClick={() => onChange(urls.filter((_, i) => i !== idx))}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center bg-primary/90 text-white hover:bg-red-600"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
      <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-primary/30 bg-white px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white">
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{uploading ? "Uploading..." : "Add & Frame Product Photo"}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="visually-hidden"
          onChange={(e) => {
            onUpload(e.target.files?.[0] || null);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

export function KeyValueEditor({
  value,
  onChange,
}: {
  value: Record<string, unknown>;
  onChange: (next: Record<string, string>) => void;
}) {
  const entries = Object.entries(value && typeof value === "object" ? value : {}).map(
    ([k, v]) => [k, String(v ?? "")] as [string, string]
  );

  function commit(nextEntries: [string, string][]) {
    const obj: Record<string, string> = {};
    for (const [k, v] of nextEntries) {
      if (k.trim()) obj[k.trim()] = v;
    }
    onChange(obj);
  }

  return (
    <div className="space-y-2 border border-rule bg-paper-soft p-3">
      {entries.length === 0 && (
        <p className="text-xs text-muted">No extra attributes set.</p>
      )}
      {entries.map(([k, v], idx) => (
        <div key={idx} className="grid grid-cols-12 items-center gap-2">
          <input
            type="text"
            value={k}
            onChange={(e) => {
              const next = [...entries];
              next[idx] = [e.target.value, v];
              commit(next);
            }}
            placeholder="Key (e.g. group)"
            className="col-span-5 min-h-[36px] border border-rule bg-white px-2.5 font-mono text-xs text-primary focus:border-cobalt focus:outline-none"
          />
          <input
            type="text"
            value={v}
            onChange={(e) => {
              const next = [...entries];
              next[idx] = [k, e.target.value];
              commit(next);
            }}
            placeholder="Value (e.g. govt_cyber)"
            className="col-span-6 min-h-[36px] border border-rule bg-white px-2.5 text-xs text-ink focus:border-cobalt focus:outline-none"
          />
          <button
            type="button"
            onClick={() => commit(entries.filter((_, i) => i !== idx))}
            aria-label="Remove attribute"
            className="col-span-1 grid h-[36px] place-items-center text-muted hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          const obj: Record<string, string> = {};
          for (const [k, v] of entries) obj[k] = v;
          obj[`key_${entries.length + 1}`] = "";
          onChange(obj);
        }}
        className="inline-flex min-h-[34px] items-center gap-1.5 border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Add Field</span>
      </button>
    </div>
  );
}
