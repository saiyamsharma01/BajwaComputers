import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return (
      <section className="border border-red-200 bg-red-50 p-8 text-red-900">
        <h1 className="font-display text-2xl">403 — Access Denied</h1>
        <p className="mt-2 text-sm">
          Only super administrators can view or modify site settings.
        </p>
      </section>
    );
  }
  const settings = await getSiteSettings();
  return <SettingsForm initial={settings} />;
}
