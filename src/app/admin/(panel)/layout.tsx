import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { readLocalDb } from "@/lib/db/local-store";
import { getSiteSettings } from "@/lib/db/queries";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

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
  const badges: Record<string, number> = {};

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const [newEnquiries, pendingOrders] = await Promise.all([
      supabase
        .from("enquiries")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);
    if (newEnquiries.count) badges.enquiries = newEnquiries.count;
    if (pendingOrders.count) badges.orders = pendingOrders.count;
  } else if (isLocalDevMode()) {
    const db = readLocalDb();
    const newEnq = db.enquiries.filter((e) => e.status === "new").length;
    const pendOrd = db.orders.filter((o) => o.status === "pending").length;
    if (newEnq) badges.enquiries = newEnq;
    if (pendOrd) badges.orders = pendOrd;
  }

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <AdminSidebar
        brandName={settings.brand_name}
        adminEmail={admin.email}
        role={admin.role}
        mode={admin.mode}
        badges={badges}
      />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
