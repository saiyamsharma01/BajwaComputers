"use client";

import { Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CsvImportPanel } from "@/components/admin/CsvImportPanel";
import type { FieldDef, ResourceConfig } from "@/lib/admin/resources";

type RowRecord = Record<string, unknown> & { id: string };

function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return value.slice(0, 10);
  }
  if (typeof value === "object") return JSON.stringify(value).slice(0, 40);
  return String(value);
}

function buildInitialForm(config: ResourceConfig, row?: RowRecord): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const f of config.fields) {
    if (row && f.name in row) {
      if (f.type === "json") {
        state[f.name] = JSON.stringify(row[f.name] ?? f.defaultValue ?? [], null, 2);
      } else if (f.type === "tags") {
        state[f.name] = Array.isArray(row[f.name]) ? (row[f.name] as string[]).join(", ") : "";
      } else if (f.type === "date" && typeof row[f.name] === "string") {
        state[f.name] = (row[f.name] as string).slice(0, 10);
      } else {
        state[f.name] = row[f.name] ?? "";
      }
    } else if (f.type === "json") {
      state[f.name] = JSON.stringify(f.defaultValue ?? [], null, 2);
    } else if (f.type === "boolean") {
      state[f.name] = Boolean(f.defaultValue ?? false);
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<RowRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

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
      setFormState((prev) => ({
        ...prev,
        [field.name]: field.type === "private_image" ? json.path : json.url,
      }));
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
      await loadRows();
    } catch {
      setFormError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(`Delete this ${config.singular.toLowerCase()}?`)) return;
    const res = await fetch(`/api/admin/${config.key}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadRows();
    } else {
      const json = (await res.json()) as { error?: string };
      setError(json.error || "Delete failed.");
    }
  }

  const filtered = rows.filter((row) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q));
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-primary">{config.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{config.description}</p>
        </div>
        {config.allowCreate !== false && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add {config.singular}</span>
          </button>
        )}
      </div>

      {config.extraCsvImport && <CsvImportPanel onImported={loadRows} />}

      <div className="mb-4">
        <search>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.title.toLowerCase()}...`}
            aria-label={`Search ${config.title}`}
            className="w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </search>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Loading {config.title.toLowerCase()}...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No records found.{" "}
            {config.allowCreate !== false && (
              <button
                type="button"
                onClick={openCreate}
                className="font-semibold text-primary underline"
              >
                Create your first {config.singular.toLowerCase()}
              </button>
            )}
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-surface">
              <tr>
                {config.columns.map((col) => (
                  <th
                    key={col.key}
                    className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  {config.columns.map((col) => (
                    <td
                      key={col.key}
                      className="max-w-[260px] truncate px-4 py-3 text-slate-700"
                    >
                      {formatCell(row[col.key])}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-200 hover:text-primary"
                        aria-label={`Edit ${config.singular}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {config.allowDelete !== false && (
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${config.singular}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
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

      {(isCreating || editing) && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? `Edit ${config.singular}` : `Add ${config.singular}`}
        >
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={closeModal}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSave}
            className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-ink">
                {editing ? `Edit ${config.singular}` : `New ${config.singular}`}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {editing && (
                <p className="rounded-md bg-surface px-3 py-1.5 text-xs text-slate-500">
                  ID: <code>{editing.id}</code>
                </p>
              )}

              {config.fields.map((field) => {
                const value = formState[field.name];
                return (
                  <div key={field.name} className="flex flex-col gap-1.5">
                    {field.type !== "boolean" && (
                      <label
                        htmlFor={`field-${field.name}`}
                        className="text-sm font-medium text-ink"
                      >
                        {field.label}{" "}
                        {field.required && <span className="text-red-600">*</span>}
                      </label>
                    )}

                    {field.type === "textarea" || field.type === "json" ? (
                      <textarea
                        id={`field-${field.name}`}
                        rows={field.type === "json" ? 5 : 3}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className={`rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none ${
                          field.type === "json" ? "font-mono text-xs" : ""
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
                        className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-ink focus:border-primary focus:outline-none"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "boolean" ? (
                      <label className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-sm font-medium text-ink">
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
                    ) : field.type === "image" || field.type === "private_image" ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            id={`field-${field.name}`}
                            type="text"
                            required={field.required}
                            placeholder={
                              field.type === "private_image"
                                ? "Upload private photo..."
                                : "https://... or upload"
                            }
                            value={String(value ?? "")}
                            onChange={(e) =>
                              setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                            }
                            className="min-h-[42px] flex-1 rounded-lg border border-slate-300 px-3 text-sm text-ink focus:border-primary focus:outline-none"
                          />
                          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-semibold text-primary hover:bg-slate-100">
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
                              onChange={(e) =>
                                handleUpload(field, e.target.files?.[0] || null)
                              }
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
                        className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    )}

                    {field.help && (
                      <span className="text-xs text-slate-500">{field.help}</span>
                    )}
                  </div>
                );
              })}

              {formError && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-surface px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-ink hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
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
