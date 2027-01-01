export type AdminRole = "super_admin" | "editor";
export type AdminAction = "read" | "create" | "update" | "delete";

const NO_DELETE: readonly AdminAction[] = ["read", "create", "update"];
const READ_UPDATE: readonly AdminAction[] = ["read", "update"];

/**
 * Editor permissions per resource key from src/lib/admin/resources.ts (decision D2).
 * Anything not listed here is super_admin only (deny-by-default).
 */
export const EDITOR_PERMISSIONS: Readonly<
  Record<string, readonly AdminAction[]>
> = {
  sliders: NO_DELETE,
  highlights: NO_DELETE,
  courses: NO_DELETE,
  faculty: NO_DELETE,
  gallery: NO_DELETE,
  reviews: NO_DELETE,
  "product-categories": NO_DELETE,
  products: NO_DELETE,
  "blog-categories": NO_DELETE,
  blog: NO_DELETE,
  enquiries: READ_UPDATE,
  orders: READ_UPDATE,
};

/**
 * Explicit list of resources restricted strictly to super_admin.
 * Enforced against ADMIN_RESOURCES by permissions.test.ts.
 */
export const SUPER_ADMIN_ONLY_RESOURCES: readonly string[] = [
  "certificates",
  "students",
  "results",
  "employees",
];

export function can(
  role: string,
  resource: string,
  action: AdminAction
): boolean {
  if (role === "super_admin") return true;
  if (role === "editor") {
    if (!Object.hasOwn(EDITOR_PERMISSIONS, resource)) return false;
    return EDITOR_PERMISSIONS[resource].includes(action);
  }
  return false;
}

export function actionForMethod(method: string): AdminAction | null {
  switch (method.toUpperCase()) {
    case "GET":
      return "read";
    case "POST":
      return "create";
    case "PATCH":
    case "PUT":
      return "update";
    case "DELETE":
      return "delete";
    default:
      return null;
  }
}
