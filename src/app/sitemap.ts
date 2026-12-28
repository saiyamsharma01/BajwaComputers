import type { MetadataRoute } from "next";
import {
  getBlogPosts,
  getCourses,
  getProducts,
  getSiteSettings,
} from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, courses, products, posts] = await Promise.all([
    getSiteSettings(),
    getCourses(false),
    getProducts(),
    getBlogPosts(),
  ]);

  const base = (
    settings.domain_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.bajwacomputers.in"
  ).replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/about",
    "/courses",
    "/services",
    "/shop",
    "/check-result",
    "/verify-employee",
    "/blog",
    "/contact",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1 : 0.8,
  }));

  const courseRoutes = courses.map((course) => ({
    url: `${base}/courses/${course.slug}`,
    lastModified: new Date(course.updated_at || Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  const productRoutes = products.map((product) => ({
    url: `${base}/shop/${product.slug}`,
    lastModified: new Date(product.updated_at || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const blogRoutes = posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at || Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...courseRoutes, ...productRoutes, ...blogRoutes];
}
