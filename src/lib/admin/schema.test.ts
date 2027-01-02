import { describe, expect, it } from "vitest";
import { ADMIN_RESOURCES } from "@/lib/admin/resources";
import { buildResourceSchema, isUuid } from "@/lib/admin/schema";

describe("buildResourceSchema", () => {
  it("validates UUID strings strictly", () => {
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("")).toBe(false);
  });

  it("rejects unknown keys on create and update", () => {
    const createSchema = buildResourceSchema(ADMIN_RESOURCES.courses, "create");
    const res = createSchema.safeParse({
      title: "Python",
      slug: "python",
      category: "Coding",
      short_description: "Learn Python basics.",
      is_admin: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects unsafe javascript: and data: URLs", () => {
    const schema = buildResourceSchema(ADMIN_RESOURCES.sliders, "create");
    const bad = schema.safeParse({
      title: "Hero",
      image_url: "javascript:alert(1)",
    });
    expect(bad.success).toBe(false);

    const badCta = schema.safeParse({
      title: "Hero",
      image_url: "/images/bajwa-storefront.jpg",
      primary_cta_href: "data:text/html,<script>alert(1)</script>",
    });
    expect(badCta.success).toBe(false);

    const good = schema.safeParse({
      title: "Hero",
      image_url: "/images/bajwa-storefront.jpg",
      primary_cta_href: "/courses",
    });
    expect(good.success).toBe(true);
  });

  it("rejects empty update payloads", () => {
    const updateSchema = buildResourceSchema(ADMIN_RESOURCES.courses, "update");
    expect(updateSchema.safeParse({}).success).toBe(false);
  });

  it("rejects invalid slugs and oversized markdown", () => {
    const blogCreate = buildResourceSchema(ADMIN_RESOURCES.blog, "create");
    expect(
      blogCreate.safeParse({
        title: "Post",
        slug: "Bad Slug!",
        excerpt: "Excerpt",
        content_markdown: "Hello",
      }).success
    ).toBe(false);

    expect(
      blogCreate.safeParse({
        title: "Post",
        slug: "good-slug",
        excerpt: "Excerpt",
        content_markdown: "x".repeat(100_001),
      }).success
    ).toBe(false);
  });

  it("rejects out-of-range review ratings", () => {
    const schema = buildResourceSchema(ADMIN_RESOURCES.reviews, "create");
    expect(
      schema.safeParse({
        student_name: "Test",
        rating: 6,
        comment: "Great",
      }).success
    ).toBe(false);
    expect(
      schema.safeParse({
        student_name: "Test",
        rating: 5,
        comment: "Great",
      }).success
    ).toBe(true);
  });

  it("allows syllabus modules with optional module label and rejects unknown keys", () => {
    const schema = buildResourceSchema(ADMIN_RESOURCES.courses, "create");
    expect(
      schema.safeParse({
        title: "Diploma in Computer Application",
        slug: "diploma-in-computer-application",
        category: "Diploma",
        short_description: "Core DCA course",
        syllabus: [
          {
            module: "Subject 01",
            title: "Basic HTML",
            topics: ["Tags", "Forms"],
          },
        ],
      }).success
    ).toBe(true);

    expect(
      schema.safeParse({
        title: "Diploma in Computer Application",
        slug: "diploma-in-computer-application",
        category: "Diploma",
        short_description: "Core DCA course",
        syllabus: [
          {
            module: "Subject 01",
            title: "Basic HTML",
            topics: ["Tags"],
            injected: true,
          },
        ],
      }).success
    ).toBe(false);
  });

  it("validates all 14 student fields including aadhaar_last4 and gender", () => {
    const schema = buildResourceSchema(ADMIN_RESOURCES.students, "create");
    expect(
      schema.safeParse({
        full_name: "Harpreet Singh",
        sr_no: "101",
        father_name: "Gurmeet Singh",
        course_duration: "6 Months",
        grade: "A+",
        registration_no: "BC-REG-2026-101",
        certification_no: "BC-CERT-2026-101",
        aadhaar_last4: "4829",
        roll_number: "BC-2026-101",
        email: "harpreet@example.com",
        gender: "Male",
        course_id: "550e8400-e29b-41d4-a716-446655440000",
        date_of_birth: "2004-05-12",
        photo_path: "student_101.jpg",
      }).success
    ).toBe(true);

    expect(
      schema.safeParse({
        full_name: "Harpreet Singh",
        roll_number: "BC-2026-102",
        date_of_birth: "2004-05-12",
        aadhaar_last4: "123456789012",
      }).success
    ).toBe(false);

    expect(
      schema.safeParse({
        full_name: "Harpreet Singh",
        roll_number: "BC-2026-103",
        date_of_birth: "2004-05-12",
        gender: "Invalid",
      }).success
    ).toBe(false);
  });
});
