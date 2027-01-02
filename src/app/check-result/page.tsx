import type { Metadata } from "next";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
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
      <EditorialPageHeader
        index="05"
        kicker="Student Records Portal"
        title="Check Exam"
        italicWord="Result"
        subtitle="Enter your roll number and exact date of birth to view your published marksheet and download an official PDF copy."
        tone="ink"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Check Result" }]}
      />

      <section className="grain-surface bg-custard">
        <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <ResultCheckerClient />
        </div>
      </section>
    </PublicShell>
  );
}
