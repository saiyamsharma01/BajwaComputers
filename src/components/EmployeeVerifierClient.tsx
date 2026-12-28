"use client";

import { BadgeCheck, Loader2, Search, ShieldAlert, User } from "lucide-react";
import { useState } from "react";
import type { PublicEmployeeVerification } from "@/types/db";

export function EmployeeVerifierClient() {
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employee, setEmployee] = useState<PublicEmployeeVerification | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setEmployee(null);

    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/verify-employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: employeeId,
          website: String(fd.get("website") || ""),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        employee?: PublicEmployeeVerification;
        error?: string;
      };
      if (!res.ok || !json.employee) {
        setError(json.error || "No employee record found.");
        return;
      }
      setEmployee(json.employee);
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
            <label htmlFor="emp-website">Website</label>
            <input id="emp-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="employee-id" className="text-sm font-medium text-ink">
                Employee ID <span className="text-red-600">*</span>
              </label>
              <input
                id="employee-id"
                name="employee_id"
                type="text"
                required
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="e.g. BC-EMP-001"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="min-h-[48px] rounded-lg border border-slate-300 px-3.5 text-base text-ink focus:border-primary focus:outline-none"
              />
            </div>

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
              <span>{loading ? "Verifying..." : "Verify"}</span>
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            For privacy, verification displays only name, photo, role, and active status.
          </p>
        </form>
      </search>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {employee && (
        <article
          aria-live="polite"
          className="flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-md sm:flex-row sm:text-left"
        >
          <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-200 bg-surface">
            {employee.photo_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={employee.photo_url}
                alt={employee.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-12 w-12 text-slate-400" aria-hidden="true" />
            )}
          </div>

          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              ID: {employee.employee_id}
            </p>
            <h2 className="mt-1 font-serif text-3xl text-primary">
              {employee.full_name}
            </h2>
            <p className="mt-1 text-base font-medium text-ink">
              {employee.role_title}
            </p>

            <div className="mt-4">
              {employee.is_active ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-red-800">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Inactive</span>
                </span>
              )}
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
