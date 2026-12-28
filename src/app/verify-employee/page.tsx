import type { Metadata } from "next";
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
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Official Verification
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Verify Employee
            </h1>
            <p className="mt-3 text-base text-slate-200">
              Enter an official employee ID to confirm name, photo, role, and active
              status.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <EmployeeVerifierClient />
      </section>
    </PublicShell>
  );
}
