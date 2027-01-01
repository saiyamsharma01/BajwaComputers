import { revalidatePath, revalidateTag } from "next/cache";

const PUBLIC_CATALOG_RESOURCES = new Set([
  "sliders",
  "highlights",
  "courses",
  "faculty",
  "certificates",
  "gallery",
  "reviews",
  "product-categories",
  "products",
  "blog-categories",
  "blog",
  "site_settings",
]);

export function revalidateForResource(resource: string): void {
  if (!PUBLIC_CATALOG_RESOURCES.has(resource)) return;
  try {
    revalidateTag("catalog");
    revalidateTag(resource);
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside Next.js request/cache context (e.g., unit tests).
  }
}
