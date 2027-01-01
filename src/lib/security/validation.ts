import { z } from "zod";

const phoneRegex = /^[+\d][\d\s\-()]{6,20}$/;

export const enquirySchema = z.object({
  source_type: z.enum(["contact", "course", "general"]).default("contact"),
  course_id: z.string().uuid().optional().nullable().or(z.literal("")),
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160)
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number.")
    .max(24),
  subject: z.string().trim().max(160).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your message.")
    .max(2000),
  website: z.string().max(0).optional().default(""), // Honeypot
  started_at: z.number().optional(),
  turnstile_token: z.string().max(2048).optional().default(""),
});

export const resultLookupSchema = z.object({
  roll_number: z
    .string()
    .trim()
    .min(2, "Please enter a valid roll number.")
    .max(40),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date of birth."),
  website: z.string().max(0).optional().default(""),
  turnstile_token: z.string().max(2048).optional().default(""),
});

export const employeeVerifySchema = z.object({
  employee_id: z
    .string()
    .trim()
    .min(2, "Please enter a valid employee ID.")
    .max(40),
  website: z.string().max(0).optional().default(""),
  turnstile_token: z.string().max(2048).optional().default(""),
});

export const orderRequestSchema = z.object({
  customer_name: z.string().trim().min(2, "Full name is required.").max(120),
  customer_email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160)
    .optional()
    .or(z.literal("")),
  customer_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number.")
    .max(24),
  shipping_address: z
    .string()
    .trim()
    .min(10, "Please enter your complete delivery address.")
    .max(500),
  notes: z.string().trim().max(500).optional().default(""),
  items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty.")
    .max(30),
  website: z.string().max(0).optional().default(""),
  started_at: z.number().optional(),
  turnstile_token: z.string().max(2048).optional().default(""),
});

export const csvResultRowSchema = z.object({
  roll_number: z.string().trim().min(1, "roll_number is required"),
  exam_name: z.string().trim().min(1, "exam_name is required"),
  exam_session: z.string().trim().default(""),
  course_slug: z.string().trim().optional().default(""),
  subject: z.string().trim().min(1, "subject is required"),
  max_marks: z.coerce.number().positive("max_marks must be > 0").max(1000),
  obtained_marks: z.coerce.number().min(0, "obtained_marks must be >= 0").max(1000),
  grade: z.string().trim().optional().default(""),
  result_status: z
    .enum(["pass", "fail", "reappear", "pending"])
    .optional()
    .default("pending"),
  certificate_number: z.string().trim().optional().default(""),
  issue_date: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "issue_date must be YYYY-MM-DD")
    .optional()
    .default(""),
  is_published: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === "true" || v === "1" || v === "yes"),
});
