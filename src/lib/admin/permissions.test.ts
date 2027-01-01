import { describe, expect, it } from "vitest";
import {
  actionForMethod,
  can,
  EDITOR_PERMISSIONS,
  SUPER_ADMIN_ONLY_RESOURCES,
} from "@/lib/admin/permissions";
import { ADMIN_RESOURCES } from "@/lib/admin/resources";

describe("admin permissions (D2 matrix)", () => {
  it("allows super_admin full access to every resource and action", () => {
    for (const key of Object.keys(ADMIN_RESOURCES)) {
      for (const action of ["read", "create", "update", "delete"] as const) {
        expect(can("super_admin", key, action)).toBe(true);
      }
    }
  });

  it("denies editors access to restricted resources", () => {
    for (const key of SUPER_ADMIN_ONLY_RESOURCES) {
      for (const action of ["read", "create", "update", "delete"] as const) {
        expect(can("editor", key, action)).toBe(false);
      }
    }
  });

  it("allows editors read/create/update (no delete) on content resources", () => {
    for (const key of [
      "sliders",
      "highlights",
      "courses",
      "faculty",
      "gallery",
      "reviews",
      "product-categories",
      "products",
      "blog-categories",
      "blog",
    ]) {
      expect(can("editor", key, "read")).toBe(true);
      expect(can("editor", key, "create")).toBe(true);
      expect(can("editor", key, "update")).toBe(true);
      expect(can("editor", key, "delete")).toBe(false);
    }
  });

  it("allows editors read/update only on enquiries and orders", () => {
    for (const key of ["enquiries", "orders"]) {
      expect(can("editor", key, "read")).toBe(true);
      expect(can("editor", key, "update")).toBe(true);
      expect(can("editor", key, "create")).toBe(false);
      expect(can("editor", key, "delete")).toBe(false);
    }
  });

  it("denies unknown roles and prototype keys", () => {
    expect(can("viewer", "courses", "read")).toBe(false);
    expect(can("", "courses", "read")).toBe(false);
    expect(can("editor", "constructor", "read")).toBe(false);
    expect(can("editor", "toString", "read")).toBe(false);
    expect(can("editor", "__proto__", "read")).toBe(false);
  });

  it("maps HTTP methods to actions", () => {
    expect(actionForMethod("GET")).toBe("read");
    expect(actionForMethod("POST")).toBe("create");
    expect(actionForMethod("PATCH")).toBe("update");
    expect(actionForMethod("PUT")).toBe("update");
    expect(actionForMethod("DELETE")).toBe("delete");
    expect(actionForMethod("TRACE")).toBeNull();
  });

  it("covers every resource in ADMIN_RESOURCES explicitly", () => {
    const restricted = new Set<string>(SUPER_ADMIN_ONLY_RESOURCES);
    for (const key of Object.keys(ADMIN_RESOURCES)) {
      const covered = Object.hasOwn(EDITOR_PERMISSIONS, key) || restricted.has(key);
      expect(covered, `Resource "${key}" missing from permission matrix`).toBe(true);
    }
  });
});
