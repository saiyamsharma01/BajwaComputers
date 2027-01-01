"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[route-error]", { digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-[80svh] items-center bg-paper px-4 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <span className="mono-index text-xs uppercase text-accent">
          Something went wrong
        </span>
        <h1 className="display-section mt-3 text-primary">
          We couldn&rsquo;t load this page.
        </h1>
        <p className="mt-4 text-base text-muted">
          Please try again in a moment, or return to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="tap-press min-h-[48px] bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="tap-press inline-flex min-h-[48px] items-center border border-primary px-6 text-xs font-semibold uppercase tracking-widest text-primary hover:bg-primary hover:text-white"
          >
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
