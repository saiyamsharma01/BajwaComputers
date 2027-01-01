import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { can } from "@/lib/admin/permissions";
import { ADMIN_RESOURCES } from "@/lib/admin/resources";
import { getAuthenticatedAdmin } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) notFound();

  const admin = await getAuthenticatedAdmin();
  if (!admin || !can(admin.role, resource, "read")) {
    return (
      <section className="border border-red-200 bg-red-50 p-8 text-red-900">
        <h1 className="font-display text-2xl">403 — Access Denied</h1>
        <p className="mt-2 text-sm">
          Your account role does not have permission to view this section.
        </p>
      </section>
    );
  }

  return <ResourceManager config={config} />;
}
