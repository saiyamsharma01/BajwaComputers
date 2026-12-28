import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getDatabaseConnectionState, getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const [settings, dbState] = await Promise.all([
    getSiteSettings(),
    getDatabaseConnectionState(),
  ]);

  return <AdminLoginForm brandName={settings.brand_name} dbState={dbState} />;
}
