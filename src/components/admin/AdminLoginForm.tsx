"use client";

import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm({
  brandName,
  dbState,
}: {
  brandName: string;
  dbState: "supabase" | "local_dev" | "unconfigured";
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-12">
      {/* Left Brand Monolith */}
      <aside className="hidden flex-col justify-between bg-primary p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div>
          <Link
            href="/"
            className="mono-index inline-flex items-center gap-2 text-[11px] uppercase text-slate-300 transition-colors hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to website</span>
          </Link>
          <div className="mt-14">
            <span className="mono-index text-[11px] uppercase text-amber-300">
              Control Console
            </span>
            <h2 className="font-display mt-3 text-4xl leading-[1.08] text-white xl:text-5xl">
              {brandName}
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">
              Manage every course, service card, student record, exam result CSV, employee ID, order request, blog post, and site setting from one secured dashboard.
            </p>
          </div>
        </div>

        <div className="space-y-4 border-t border-white/15 pt-6">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2 w-2 rounded-full ${
                dbState === "supabase"
                  ? "bg-emerald-400"
                  : dbState === "local_dev"
                  ? "bg-amber-400"
                  : "bg-red-400"
              }`}
              aria-hidden="true"
            />
            <span className="mono-index text-[11px] uppercase text-slate-200">
              {dbState === "supabase"
                ? "Supabase PostgreSQL Live"
                : dbState === "local_dev"
                ? "Local Dev Database Active"
                : "Database Pending Setup"}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Protected with server-side session checks, CSRF validation, login rate limiting, and PostgreSQL Row Level Security.
          </p>
        </div>
      </aside>

      {/* Right Sign-In Form */}
      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md border border-rule bg-white p-7 sm:p-10">
          <div className="flex items-center justify-between gap-4 border-b border-rule pb-6">
            <div>
              <span className="mono-index text-[10px] uppercase text-accent">
                Authorized Access Only
              </span>
              <h1 className="font-display mt-1 text-3xl text-primary">
                Admin Sign In
              </h1>
            </div>
            <div className="grid h-11 w-11 shrink-0 place-items-center bg-primary text-amber-300">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          {dbState === "unconfigured" && (
            <div
              role="status"
              className="mt-6 border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <strong className="block font-semibold">
                Supabase environment variables are not set on this host yet.
              </strong>
              Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
              <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Project Settings, then run the SQL schema and create an admin user to enable live login.
            </div>
          )}

          {dbState === "local_dev" && (
            <div className="mt-6 border border-rule bg-paper-soft px-4 py-2.5 text-xs text-muted">
              Running in <strong className="text-primary">Local Dev Mode</strong> using{" "}
              <code className="font-mono">.local-dev/store.json</code>. Sign in with your{" "}
              <code className="font-mono">LOCAL_DEV_ADMIN_EMAIL</code> credentials from{" "}
              <code className="font-mono">.env.local</code>.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="mono-index text-[11px] uppercase text-ink"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bajwacomputers.in"
                className="min-h-[48px] border border-rule bg-paper-soft px-3.5 text-base text-ink transition-colors focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="mono-index text-[11px] uppercase text-ink"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="min-h-[48px] w-full border border-rule bg-paper-soft px-3.5 pr-12 text-base text-ink transition-colors focus:border-cobalt focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-muted hover:bg-paper hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || dbState === "unconfigured"}
              className="tap-press inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{submitting ? "Signing in..." : "Sign In to Console"}</span>
            </button>
          </form>

          <p className="mt-6 text-center lg:hidden">
            <Link
              href="/"
              className="mono-index inline-flex items-center gap-1.5 text-[11px] uppercase text-cobalt hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to website</span>
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
