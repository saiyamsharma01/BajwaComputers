import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { ADMIN_RESOURCES } from "@/lib/admin/resources";

export const dynamic = "force-dynamic";

export default async function AdminResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) notFound();

  return <ResourceManager config={config} />;
}
