"use client";

import {
  CheckCircle2,
  Download,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CsvImportPanel } from "@/components/admin/CsvImportPanel";
import {
  ImageListEditor,
  KeyValueEditor,
  MarksEditor,
  StringListEditor,
  SyllabusEditor,
} from "@/components/admin/StructuredFieldEditors";
import type {
  ColumnDef,
  FieldDef,
  LookupKey,
  ResourceConfig,
} from "@/lib/admin/resources";

type RowRecord = Record<string, unknown> & { id: string };
type LookupMap = Partial<Record<LookupKey, { value: string; label: string }[]>>;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function badgeTone(value: string): string {
  const s = value.toLowerCase();
  if (s === "new" || s === "pending" || s === "reappear" || s === "stat") {
    return "border-amber-300 bg-amber-50 text-amber-900";
  }
  if (s === "confirmed" || s === "contacted" || s === "shipped" || s === "project") {
    return "border-sky-300 bg-sky-50 text-sky-900";
  }
  if (
    s === "resolved" ||
    s === "delivered" ||
    s === "pass" ||
    s === "published" ||
    s === "active" ||
    s === "completed"
  ) {
    return "border-emerald-300 bg-emerald-50 text-emerald-900";
  }
  if (s === "fail" || s === "cancelled" || s === "spam" || s === "dropped") {
    return "border-red-300 bg-red-50 text-red-800";
  }
  return "border-rule bg-paper-soft text-ink";
}

function buildInitialForm(
  config: ResourceConfig,
  row?: RowRecord
): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const f of config.fields) {
    if (row && f.name in row) {
      if (f.type === "json") {
        state[f.name] = JSON.stringify(row[f.name] ?? f.defaultValue ?? [], null, 2);
      } else if (f.type === "tags") {
        state[f.name] = Array.isArray(row[f.name])
          ? (row[f.name] as string[]).join(", ")
          : "";
      } else if (f.type === "date" && typeof row[f.name] === "string") {
        state[f.name] = (row[f.name] as string).slice(0, 10);
      } else if (f.type === "boolean") {
        state[f.name] = Boolean(row[f.name]);
      } else if (
        f.type === "string_list" ||
        f.type === "syllabus" ||
        f.type === "marks" ||
        f.type === "image_list"
      ) {
        state[f.name] = Array.isArray(row[f.name]) ? row[f.name] : [];
      } else if (f.type === "kv_map") {
        state[f.name] =
          row[f.name] && typeof row[f.name] === "object" ? row[f.name] : {};
      } else {
        state[f.name] = row[f.name] ?? "";
      }
    } else if (f.type === "json") {
      state[f.name] = JSON.stringify(f.defaultValue ?? [], null, 2);
    } else if (f.type === "boolean") {
      state[f.name] = Boolean(f.defaultValue ?? false);
    } else if (
      f.type === "string_list" ||
      f.type === "syllabus" ||
      f.type === "marks" ||
      f.type === "image_list"
    ) {
      state[f.name] = Array.isArray(f.defaultValue) ? f.defaultValue : [];
    } else if (f.type === "kv_map") {
      state[f.name] =
        f.defaultValue && typeof f.defaultValue === "object" ? f.defaultValue : {};
    } else if (f.type === "tags") {
      state[f.name] = "";
    } else {
      state[f.name] = f.defaultValue ?? "";
    }
  }
  return state;
}

export function ResourceManager({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<RowRecord[]>([]);
  const [lookups, setLookups] = useState<LookupMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editing, setEditing] = useState<RowRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<RowRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const notify = useCallback((kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/${config.key}`);
      const json = (await res.json()) as { rows?: RowRecord[]; error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to load records.");
        return;
      }
      setRows(json.rows ?? []);
    } catch {
      setError("Network error loading records.");
    } finally {
      setLoading(false);
    }
  }, [config.key]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  // Load foreign-key lookup dropdowns only when needed by this resource
  const needsLookups = config.fields.some((f) => f.type === "relation");
  useEffect(() => {
    if (!needsLookups) return;
    fetch("/api/admin/lookups")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: LookupMap) => setLookups(data))
      .catch(() => {});
  }, [needsLookups]);

  useEffect(() => {
    if (!isCreating && !editing && !confirmDelete) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsCreating(false);
        setEditing(null);
        setConfirmDelete(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCreating, editing, confirmDelete]);

  function openCreate() {
    setEditing(null);
    setIsCreating(true);
    setFormError(null);
    setFormState(buildInitialForm(config));
  }

  function openEdit(row: RowRecord) {
    setIsCreating(false);
    setEditing(row);
    setFormError(null);
    setFormState(buildInitialForm(config, row));
  }

  function closeModal() {
    setIsCreating(false);
    setEditing(null);
    setFormError(null);
  }

  async function handleToggle(row: RowRecord, colKey: string) {
    const token = `${row.id}:${colKey}`;
    setTogglingKey(token);
    const nextVal = !Boolean(row[colKey]);
    try {
      const res = await fetch(`/api/admin/${config.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, [colKey]: nextVal }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        notify("err", json.error || "Could not update status.");
        return;
      }
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, [colKey]: nextVal } : r))
      );
      notify("ok", `${config.singular} marked ${nextVal ? "visible" : "hidden"}.`);
    } catch {
      notify("err", "Network error updating toggle.");
    } finally {
      setTogglingKey(null);
    }
  }

  async function handleUpload(field: FieldDef, file: File | null) {
    if (!file) return;
    setUploadingField(field.name);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", field.bucket || "public-media");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { url?: string; path?: string; error?: string };
      if (!res.ok) {
        setFormError(json.error || "Image upload failed.");
        return;
      }
      if (field.type === "image_list" && json.url) {
        setFormState((prev) => {
          const existing = Array.isArray(prev[field.name])
            ? (prev[field.name] as string[])
            : [];
          return { ...prev, [field.name]: [...existing, json.url!] };
        });
      } else {
        setFormState((prev) => ({
          ...prev,
          [field.name]: field.type === "private_image" ? json.path : json.url,
        }));
      }
      notify("ok", "Image uploaded.");
    } catch {
      setFormError("Upload failed due to a network error.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const payload: Record<string, unknown> = {};
    for (const f of config.fields) {
      const val = formState[f.name];
      if (f.type === "json") {
        try {
          payload[f.name] = JSON.parse(String(val || "[]"));
        } catch {
          setFormError(`Invalid JSON in field "${f.label}".`);
          setSaving(false);
          return;
        }
      } else if (f.type === "tags") {
        payload[f.name] = String(val || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === "string_list") {
        payload[f.name] = (Array.isArray(val) ? val : [])
          .map((s) => String(s).trim())
          .filter(Boolean);
      } else if (f.type === "syllabus") {
        payload[f.name] = (Array.isArray(val) ? val : []).map((m) => ({
          module: String((m as { module?: string }).module || "").trim(),
          title: String((m as { title?: string }).title || "").trim(),
          topics: (Array.isArray((m as { topics?: string[] }).topics)
            ? (m as { topics: string[] }).topics
            : []
          )
            .map((t) => String(t).trim())
            .filter(Boolean),
        }));
      } else {
        payload[f.name] = val;
      }
    }

    try {
      const res = await fetch(`/api/admin/${config.key}`, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...payload } : payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(json.error || "Could not save changes.");
        return;
      }
      closeModal();
      notify("ok", editing ? `${config.singular} updated.` : `${config.singular} created.`);
      await loadRows();
    } catch {
      setFormError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/${config.key}?id=${encodeURIComponent(confirmDelete.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        notify("ok", `${config.singular} deleted.`);
        setConfirmDelete(null);
        await loadRows();
      } else {
        const json = (await res.json()) as { error?: string };
        notify("err", json.error || "Delete failed.");
      }
    } catch {
      notify("err", "Network error deleting record.");
    } finally {
      setDeleting(false);
    }
  }

  function exportCsv() {
    if (filtered.length === 0) return;
    const cols = config.columns.filter((c) => c.kind !== "image");
    const escape = (v: unknown) =>
      `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = cols.map((c) => escape(c.label)).join(",");
    const lines = filtered.map((r) =>
      cols.map((c) => escape(r[c.key])).join(",")
    );
    const blob = new Blob([[header, ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.key}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = rows.filter((row) => {
    if (
      statusFilter !== "all" &&
      config.statusFilterKey &&
      String(row[config.statusFilterKey] ?? "") !== statusFilter
    ) {
      return false;
    }
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q));
  });

  function renderCell(row: RowRecord, col: ColumnDef) {
    const val = row[col.key];
    if (col.kind === "image") {
      const src = Array.isArray(val) ? String(val[0] || "") : String(val || "");
      return src ? (
        <div className="h-10 w-10 overflow-hidden border border-rule bg-paper-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="grid h-10 w-10 place-items-center border border-rule bg-paper-soft text-slate-300">
          <ImageOff className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    }

    if (col.kind === "boolean_toggle") {
      const active = Boolean(val);
      const busy = togglingKey === `${row.id}:${col.key}`;
      return (
        <button
          type="button"
          role="switch"
          aria-checked={active}
          disabled={busy}
          onClick={() => handleToggle(row, col.key)}
          className={`inline-flex h-6 w-11 items-center border transition-colors ${
            active
              ? "justify-end border-emerald-600 bg-emerald-600"
              : "justify-start border-slate-300 bg-slate-200"
          } px-0.5 disabled:opacity-50`}
          aria-label={`Toggle ${col.label}`}
        >
          <span className="block h-4 w-4 bg-white shadow-sm" />
        </button>
      );
    }

    if (col.kind === "badge") {
      const label = String(val || "—");
      return (
        <span
          className={`mono-index inline-block border px-2 py-0.5 text-[10px] uppercase ${badgeTone(
            label
          )}`}
        >
          {label.replace(/_/g, " ")}
        </span>
      );
    }

    if (col.kind === "currency") {
      if (val === null || val === undefined || val === "") return <span className="text-muted">—</span>;
      return <span className="mono-index font-medium text-primary">₹{Number(val).toLocaleString("en-IN")}</span>;
    }

    if (col.kind === "date") {
      if (!val) return <span className="text-muted">—</span>;
      return <span className="mono-index text-xs text-muted">{String(val).slice(0, 10)}</span>;
    }

    if (col.kind === "number") {
      return <span className="mono-index text-xs text-ink">{val === null || val === undefined ? "—" : String(val)}</span>;
    }

    if (val === null || val === undefined || val === "") {
      return <span className="text-muted">—</span>;
    }
    return <span className="font-medium text-ink">{String(val)}</span>;
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role={toast.kind === "ok" ? "status" : "alert"}
          className={`fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.kind === "ok"
              ? "border-emerald-700 bg-primary text-white"
              : "border-red-400 bg-red-600 text-white"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
        <div>
          <span className="mono-index text-[10px] uppercase text-accent">
            {config.group} · {rows.length} Record{rows.length === 1 ? "" : "s"}
          </span>
          <h1 className="font-display mt-1 text-3xl text-primary sm:text-4xl">
            {config.title}
          </h1>
          <p className="mt-1 text-sm text-muted">{config.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadRows}
            aria-label="Refresh records"
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-rule bg-white px-3 text-xs font-semibold text-primary hover:border-cobalt"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-rule bg-white px-3.5 text-xs font-semibold uppercase tracking-wider text-primary hover:border-cobalt disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
          {config.allowCreate !== false && (
            <button
              type="button"
              onClick={openCreate}
              className="tap-press inline-flex min-h-[42px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add {config.singular}</span>
            </button>
          )}
        </div>
      </div>

      {config.extraCsvImport && <CsvImportPanel onImported={loadRows} />}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {config.statusFilterKey && config.statusFilterOptions && (
            <>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`mono-index min-h-[38px] px-3 text-[10px] uppercase transition-colors ${
                  statusFilter === "all"
                    ? "bg-primary text-white"
                    : "border border-rule bg-white text-ink hover:border-cobalt"
                }`}
              >
                All ({rows.length})
              </button>
              {config.statusFilterOptions.map((opt) => {
                const count = rows.filter(
                  (r) => String(r[config.statusFilterKey!] ?? "") === opt.value
                ).length;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={`mono-index min-h-[38px] px-3 text-[10px] uppercase transition-colors ${
                      statusFilter === opt.value
                        ? "bg-primary text-white"
                        : "border border-rule bg-white text-ink hover:border-cobalt"
                    }`}
                  >
                    {opt.label} ({count})
                  </button>
                );
              })}
            </>
          )}
        </div>

        <search className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.title.toLowerCase()}...`}
            aria-label={`Search ${config.title}`}
            className="min-h-[40px] w-full border border-rule bg-white pl-9 pr-3 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
        </search>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Editorial Table */}
      <div className="overflow-x-auto border border-rule bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-14 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-cobalt" aria-hidden="true" />
            <span>Loading {config.title.toLowerCase()}...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-14 text-center">
            <p className="font-display text-2xl text-primary">No records found</p>
            <p className="mt-1 text-sm text-muted">
              {search || statusFilter !== "all"
                ? "Try clearing your search or filter."
                : config.allowCreate !== false
                ? `Create your first ${config.singular.toLowerCase()} to populate your website.`
                : "New submissions from the public website will appear here automatically."}
            </p>
            {config.allowCreate !== false && !search && statusFilter === "all" && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add {config.singular}</span>
              </button>
            )}
          </div>
        ) : (
          <table className="min-w-full divide-y divide-rule text-sm">
            <thead className="bg-paper-soft">
              <tr>
                {config.columns.map((col) => (
                  <th
                    key={col.key}
                    className="mono-index whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-muted"
                  >
                    {col.label}
                  </th>
                ))}
                <th className="mono-index px-4 py-3 text-right text-[10px] font-semibold uppercase text-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-paper-soft/70">
                  {config.columns.map((col) => (
                    <td
                      key={col.key}
                      className="max-w-[260px] truncate px-4 py-3"
                    >
                      {renderCell(row, col)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex h-8 items-center gap-1 border border-transparent px-2.5 text-xs font-semibold text-primary hover:border-rule hover:bg-white"
                        aria-label={`Edit ${config.singular}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      {config.allowDelete !== false && (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(row)}
                          className="grid h-8 w-8 place-items-center border border-transparent text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${config.singular}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Delete ${config.singular}`}
        >
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setConfirmDelete(null)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md border border-rule bg-white p-6 shadow-2xl">
            <span className="mono-index text-[10px] uppercase text-red-600">
              Confirm Deletion
            </span>
            <h2 className="font-display mt-1 text-2xl text-primary">
              Delete this {config.singular.toLowerCase()}?
            </h2>
            <p className="mt-2 text-sm text-muted">
              This will permanently remove{" "}
              <strong className="text-ink">
                {String(
                  confirmDelete.title ||
                    confirmDelete.name ||
                    confirmDelete.full_name ||
                    confirmDelete.order_number ||
                    confirmDelete.roll_number ||
                    confirmDelete.id
                )}
              </strong>{" "}
              from the database.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] border border-rule bg-white px-4 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-paper-soft"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={executeDelete}
                className="inline-flex min-h-[40px] items-center gap-2 bg-red-600 px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Edit / Create Drawer */}
      {(isCreating || editing) && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? `Edit ${config.singular}` : `Add ${config.singular}`}
        >
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={closeModal}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSave}
            className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-rule bg-primary px-6 py-4 text-white">
              <div>
                <span className="mono-index text-[10px] uppercase text-amber-300">
                  {config.group}
                </span>
                <h2 className="font-display text-2xl leading-tight text-white">
                  {editing ? `Edit ${config.singular}` : `New ${config.singular}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="grid h-9 w-9 place-items-center text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Close form"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              {config.fields.map((field) => {
                const value = formState[field.name];
                return (
                  <div key={field.name} className="flex flex-col gap-1.5">
                    {field.type !== "boolean" && (
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`field-${field.name}`}
                          className="mono-index text-[11px] uppercase text-ink"
                        >
                          {field.label}{" "}
                          {field.required && <span className="text-red-600">*</span>}
                        </label>
                        {field.type === "slug" && field.slugFrom && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormState((p) => ({
                                ...p,
                                [field.name]: slugify(String(p[field.slugFrom!] || "")),
                              }))
                            }
                            className="mono-index text-[10px] uppercase text-cobalt hover:text-accent"
                          >
                            Auto-generate
                          </button>
                        )}
                      </div>
                    )}

                    {field.type === "textarea" || field.type === "json" ? (
                      <textarea
                        id={`field-${field.name}`}
                        rows={field.name === "content_markdown" ? 8 : field.type === "json" ? 5 : 3}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className={`border border-rule bg-paper-soft px-3 py-2 text-sm text-ink transition-colors focus:border-cobalt focus:bg-white focus:outline-none ${
                          field.type === "json" || field.name === "content_markdown"
                            ? "font-mono text-xs"
                            : ""
                        }`}
                      />
                    ) : field.type === "select" ? (
                      <select
                        id={`field-${field.name}`}
                        required={field.required}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="min-h-[42px] border border-rule bg-paper-soft px-3 text-sm text-ink focus:border-cobalt focus:bg-white focus:outline-none"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "relation" ? (
                      <select
                        id={`field-${field.name}`}
                        required={field.required}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="min-h-[42px] border border-rule bg-paper-soft px-3 text-sm text-ink focus:border-cobalt focus:bg-white focus:outline-none"
                      >
                        <option value="">
                          {field.required ? `Select ${field.label}...` : "None"}
                        </option>
                        {(field.lookup ? lookups[field.lookup] ?? [] : []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "boolean" ? (
                      <label className="inline-flex cursor-pointer items-center gap-3 border border-rule bg-paper-soft px-3.5 py-2.5 text-sm font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={Boolean(value)}
                          onChange={(e) =>
                            setFormState((p) => ({
                              ...p,
                              [field.name]: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-primary"
                        />
                        <span>{field.label}</span>
                      </label>
                    ) : field.type === "string_list" ? (
                      <StringListEditor
                        value={Array.isArray(value) ? (value as string[]) : []}
                        onChange={(next) =>
                          setFormState((p) => ({ ...p, [field.name]: next }))
                        }
                      />
                    ) : field.type === "syllabus" ? (
                      <SyllabusEditor
                        value={
                          Array.isArray(value)
                            ? (value as { module: string; title: string; topics: string[] }[])
                            : []
                        }
                        onChange={(next) =>
                          setFormState((p) => ({ ...p, [field.name]: next }))
                        }
                      />
                    ) : field.type === "marks" ? (
                      <MarksEditor
                        value={
                          Array.isArray(value)
                            ? (value as { subject: string; max_marks: number; obtained_marks: number }[])
                            : []
                        }
                        onChange={(next) =>
                          setFormState((p) => ({ ...p, [field.name]: next }))
                        }
                      />
                    ) : field.type === "image_list" ? (
                      <ImageListEditor
                        value={Array.isArray(value) ? (value as string[]) : []}
                        uploading={uploadingField === field.name}
                        onUpload={(file) => handleUpload(field, file)}
                        onChange={(next) =>
                          setFormState((p) => ({ ...p, [field.name]: next }))
                        }
                      />
                    ) : field.type === "kv_map" ? (
                      <KeyValueEditor
                        value={
                          value && typeof value === "object"
                            ? (value as Record<string, unknown>)
                            : {}
                        }
                        onChange={(next) =>
                          setFormState((p) => ({ ...p, [field.name]: next }))
                        }
                      />
                    ) : field.type === "image" || field.type === "private_image" ? (
                      <div className="space-y-2 border border-rule bg-paper-soft p-3">
                        {field.type === "image" && Boolean(value) && (
                          <div className="relative h-32 w-full overflow-hidden border border-rule bg-white">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={String(value)}
                              alt="Preview"
                              className="h-full w-full object-contain"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFormState((p) => ({ ...p, [field.name]: "" }))
                              }
                              aria-label="Clear image"
                              className="absolute right-2 top-2 grid h-7 w-7 place-items-center bg-primary/90 text-white hover:bg-red-600"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <input
                            id={`field-${field.name}`}
                            type="text"
                            required={field.required}
                            placeholder={
                              field.type === "private_image"
                                ? "Upload private photo..."
                                : "/images/... or https://... or upload"
                            }
                            value={String(value ?? "")}
                            onChange={(e) =>
                              setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                            }
                            className="min-h-[40px] flex-1 border border-rule bg-white px-3 text-sm text-ink focus:border-cobalt focus:outline-none"
                          />
                          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-primary/30 bg-white px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white">
                            {uploadingField === field.name ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              className="visually-hidden"
                              onChange={(e) => {
                                handleUpload(field, e.target.files?.[0] || null);
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <input
                        id={`field-${field.name}`}
                        type={
                          field.type === "number"
                            ? "number"
                            : field.type === "date"
                            ? "date"
                            : "text"
                        }
                        step={field.type === "number" ? "any" : undefined}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="min-h-[42px] border border-rule bg-paper-soft px-3 text-sm text-ink focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    )}

                    {field.help && (
                      <span className="text-xs text-muted">{field.help}</span>
                    )}
                  </div>
                );
              })}

              {formError && (
                <div
                  role="alert"
                  className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {formError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-rule bg-paper-soft px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
                className="min-h-[42px] border border-rule bg-white px-5 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-paper"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="tap-press inline-flex min-h-[42px] items-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{editing ? "Save Changes" : `Create ${config.singular}`}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
