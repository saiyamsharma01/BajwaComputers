import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { ResultCheckerClient } from "@/components/ResultCheckerClient";
import { getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Check Result",
    description: `Verify exam results and download your official PDF marksheet from ${settings.brand_name}.`,
  };
}

export default function CheckResultPage() {
  return (
    <PublicShell>
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Student Portal
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Check Exam Result
            </h1>
            <p className="mt-3 text-base text-slate-200">
              Enter your roll number and exact date of birth to view your published
              result and download the PDF marksheet.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ResultCheckerClient />
      </section>
    </PublicShell>
  );
}
