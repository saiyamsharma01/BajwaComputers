import { z } from "zod";
import type { FieldDef, ResourceConfig } from "@/lib/admin/resources";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SAFE_STORAGE_PATH_REGEX = /^[a-zA-Z0-9._-]+$/;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

const safePublicUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (value === "") return true;
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const { protocol } = new URL(value);
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "Invalid URL");

const safePrivatePath = z
  .string()
  .trim()
  .max(255)
  .refine(
    (value) => value === "" || (!value.includes("..") && SAFE_STORAGE_PATH_REGEX.test(value)),
    "Invalid file path"
  );

function buildFieldSchema(field: FieldDef, resourceKey: string): z.ZodTypeAny {
  switch (field.type) {
    case "slug":
      return z
        .string()
        .trim()
        .min(1)
        .max(120)
        .regex(SLUG_REGEX, "Slug must use lowercase letters, numbers, and hyphens.");

    case "image":
      return field.required
        ? safePublicUrl.refine((v) => v.length > 0, `${field.label} is required.`)
        : safePublicUrl.nullable();

    case "private_image":
      return safePrivatePath.nullable();

    case "image_list":
      return z.array(safePublicUrl).max(20);

    case "relation":
      return z
        .union([z.string().uuid(), z.literal(""), z.null()])
        .transform((v) => (v === "" ? null : v));

    case "date":
      return z
        .union([
          z.string().regex(ISO_DATE_REGEX, "Use YYYY-MM-DD format."),
          z.string().datetime({ offset: true }),
          z.literal(""),
          z.null(),
        ])
        .transform((v) => (v === "" ? null : v));

    case "boolean":
      return z.boolean();

    case "number": {
      let num = z.coerce.number().finite();
      if (field.name === "rating") {
        num = num.int().min(1).max(5);
      } else if (field.name === "sort_order" || field.name === "stock_qty") {
        num = num.int().min(0).max(1_000_000);
      } else if (field.name === "experience_years") {
        num = num.int().min(0).max(100);
      } else if (
        field.name === "fee_amount" ||
        field.name === "price" ||
        field.name === "compare_at_price" ||
        field.name === "total_amount"
      ) {
        num = num.min(0).max(10_000_000);
      }
      return z.preprocess(
        (v) => (v === "" || v === undefined ? null : v),
        field.required ? num : num.nullable()
      );
    }

    case "select": {
      const vals = (field.options ?? []).map((o) => o.value);
      if (vals.length > 0) {
        return z.enum(vals as [string, ...string[]]);
      }
      return z.string().trim().max(100);
    }

    case "string_list":
    case "tags":
      return z.array(z.string().trim().max(200)).max(50);

    case "syllabus":
      return z
        .array(
          z
            .object({
              module: z.string().trim().max(80).optional(),
              title: z.string().trim().min(1).max(200),
              topics: z.array(z.string().trim().max(300)).max(50),
            })
            .strict()
        )
        .max(50);

    case "marks":
      return z
        .array(
          z
            .object({
              subject: z.string().trim().min(1).max(120),
              max_marks: z.coerce.number().finite().positive().max(10000),
              obtained_marks: z.coerce.number().finite().min(0).max(10000),
            })
            .strict()
            .refine((m) => m.obtained_marks <= m.max_marks, {
              message: "obtained_marks cannot exceed max_marks",
            })
        )
        .min(1)
        .max(50);

    case "kv_map":
      return z.record(z.string().max(1000));

    case "json":
      return z.unknown();

    case "textarea": {
      const maxLen =
        field.name === "content_markdown" || resourceKey === "blog"
          ? 100_000
          : 10_000;
      return z
        .string()
        .trim()
        .min(field.required ? 1 : 0)
        .max(maxLen);
    }

    case "text":
    case "password":
    default: {
      if (
        field.name.endsWith("_href") ||
        field.name.endsWith("_url")
      ) {
        return field.required
          ? safePublicUrl.refine((v) => v.length > 0, `${field.label} is required.`)
          : safePublicUrl.nullable();
      }
      if (field.name === "email" || field.name === "customer_email") {
        return z
          .union([z.literal(""), z.string().trim().email().max(254)])
          .optional();
      }
      if (field.name === "aadhaar_last4") {
        return z
          .string()
          .trim()
          .regex(
            /^$|^\d{4}$/,
            "Adhar Card Last 4 Digits must be exactly 4 numbers (e.g. 4829)."
          );
      }
      return z
        .string()
        .trim()
        .min(field.required ? 1 : 0)
        .max(500);
    }
  }
}

export function buildResourceSchema(
  config: ResourceConfig,
  mode: "create" | "update"
) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of config.fields) {
    const base = buildFieldSchema(field, config.key);
    const isRequired = Boolean(field.required) && mode === "create";
    shape[field.name] = isRequired ? base : base.optional();
  }

  // Server accepts id on update payloads only as a validated UUID (stripped before DB write)
  if (mode === "update") {
    shape.id = z.string().uuid().optional();
  }

  const schema = z.object(shape).strict();
  if (mode === "update") {
    return schema.refine(
      (obj) => Object.keys(obj).some((k) => k !== "id"),
      "At least one field must be provided to update."
    );
  }
  return schema;
}
