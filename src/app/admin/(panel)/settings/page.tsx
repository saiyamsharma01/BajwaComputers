import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSiteSettings } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <SettingsForm initial={settings} />;
}
