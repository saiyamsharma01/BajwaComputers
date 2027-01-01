"use client";

import { BadgeCheck, Loader2, Search, ShieldAlert, User } from "lucide-react";
import { useState } from "react";
import {
  isTurnstileClientEnabled,
  TurnstileWidget,
} from "@/components/security/TurnstileWidget";
import type { PublicEmployeeVerification } from "@/types/db";

export function EmployeeVerifierClient() {
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employee, setEmployee] = useState<PublicEmployeeVerification | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const needsTurnstile = isTurnstileClientEnabled();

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
          turnstile_token: turnstileToken || "",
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
      setTurnstileResetKey((k) => k + 1);
    }
  }

  return (
    <div className="space-y-8">
      <search>
        <form
          onSubmit={handleSubmit}
          className="border border-rule bg-paper-soft p-6 sm:p-8"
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
                className="min-h-[48px] border border-rule bg-white px-3.5 text-base text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || (needsTurnstile && !turnstileToken)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-primary px-7 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{loading ? "Verifying..." : "Verify"}</span>
            </button>
          </div>
          <div className="mt-4">
            <TurnstileWidget
              action="verify-employee"
              resetKey={turnstileResetKey}
              onToken={setTurnstileToken}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            For privacy, verification displays only name, photo, role, and active status.
          </p>
        </form>
      </search>

      {error && (
        <div role="alert" className="border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {employee && (
        <article
          aria-live="polite"
          className="flex flex-col items-center gap-6 border border-rule bg-paper p-8 text-center sm:flex-row sm:text-left"
        >
          <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden border border-rule bg-white">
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
            <h2 className="font-display mt-1 text-3xl text-primary">
              {employee.full_name}
            </h2>
            <p className="mt-1 text-base font-medium text-ink">
              {employee.role_title}
            </p>

            <div className="mt-4">
              {employee.is_active ? (
                <span className="mono-index inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-[11px] font-semibold uppercase text-emerald-800">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Active</span>
                </span>
              ) : (
                <span className="mono-index inline-flex items-center gap-1.5 border border-red-300 bg-red-50 px-3.5 py-1 text-[11px] font-semibold uppercase text-red-800">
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
