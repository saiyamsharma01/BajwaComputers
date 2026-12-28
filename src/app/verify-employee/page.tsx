import type { Metadata } from "next";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { EmployeeVerifierClient } from "@/components/EmployeeVerifierClient";
import { PublicShell } from "@/components/PublicShell";
import { getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Verify Employee",
    description: `Verify staff identity and active status at ${settings.brand_name}.`,
  };
}

export default function VerifyEmployeePage() {
  return (
    <PublicShell>
      <EditorialPageHeader
        index="06"
        kicker="Credential Verification"
        title="Verify"
        italicWord="Employee"
        subtitle="Enter an official employee ID to confirm name, photo, role, and active status. No private contact data is exposed."
        tone="paper"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Verify Employee" },
        ]}
      />

      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <EmployeeVerifierClient />
        </div>
      </section>
    </PublicShell>
  );
}
