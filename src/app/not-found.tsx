import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          404
        </p>
        <h1 className="mt-3 font-serif text-4xl text-primary sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 text-base text-slate-600">
          The page you are looking for may have moved or is no longer available.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Back to Home
          </Link>
          <Link
            href="/courses"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-5 text-sm font-semibold text-ink hover:bg-slate-50"
          >
            Explore Courses
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
