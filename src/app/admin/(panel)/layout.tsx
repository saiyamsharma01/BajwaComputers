import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <AdminSidebar
        brandName={settings.brand_name}
        adminEmail={admin.email}
        mode={admin.mode}
      />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
