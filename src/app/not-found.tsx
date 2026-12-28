import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="bg-paper">
        <div className="mx-auto flex max-w-3xl flex-col items-start px-4 py-28 sm:px-6 lg:px-8">
          <span className="mono-index text-xs uppercase text-accent">
            Error 404
          </span>
          <h1 className="display-hero mt-3 text-primary">
            Page not <em className="italic">found.</em>
          </h1>
          <p className="mt-4 max-w-lg text-base text-muted">
            The page you requested may have moved or is no longer available.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent"
            >
              Back to Home
            </Link>
            <Link
              href="/courses"
              className="inline-flex min-h-[48px] items-center gap-2 border border-primary px-6 text-xs font-semibold uppercase tracking-widest text-primary hover:bg-primary hover:text-white"
            >
              <span>Explore Courses</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
