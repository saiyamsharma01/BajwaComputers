import { cache } from "react";
import {
  createServerSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { readLocalDb } from "@/lib/db/local-store";
import type {
  BlogCategory,
  BlogPost,
  Certificate,
  Course,
  FacultyMember,
  GalleryItem,
  HeroSlider,
  Highlight,
  HighlightSectionType,
  Product,
  ProductCategory,
  Review,
  SiteSettings,
} from "@/types/db";

const EMPTY_SETTINGS: SiteSettings = {
  id: "unconfigured",
  brand_name: "Bajwa Computers",
  tagline: "",
  domain_url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.bajwacomputers.in",
  logo_url: null,
  logo_dark_url: null,
  favicon_url: null,
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  working_hours: "",
  map_embed_url: "",
  map_link_url: "",
  socials: {},
  theme_colors: {
    primary: "#0f2a47",
    primary_hover: "#173c63",
    accent: "#d97706",
    accent_hover: "#b45309",
    surface: "#f8fafc",
    ink: "#0f172a",
  },
  home_content: {},
  about_content: {},
  footer_content: {},
  seo_defaults: {},
  updated_at: new Date().toISOString(),
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data } = await supabase
        .from("site_settings")
        .select("*")
        .eq("singleton_key", true)
        .maybeSingle();
      if (data) return data as SiteSettings;
    } catch {
      return EMPTY_SETTINGS;
    }
    return EMPTY_SETTINGS;
  }

  if (isLocalDevMode()) {
    return readLocalDb().site_settings;
  }

  return EMPTY_SETTINGS;
});

export async function getDatabaseConnectionState(): Promise<
  "supabase" | "local_dev" | "unconfigured"
> {
  if (isSupabaseConfigured()) return "supabase";
  if (isLocalDevMode()) return "local_dev";
  return "unconfigured";
}

export async function getHeroSliders(): Promise<HeroSlider[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("hero_sliders")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data ?? []) as HeroSlider[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .hero_sliders.filter((s) => s.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
}

export const getHighlights = cache(async (sectionType?: HighlightSectionType): Promise<Highlight[]> => {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let q = supabase
      .from("highlights")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (sectionType) q = q.eq("section_type", sectionType);
    const { data } = await q;
    return (data ?? []) as Highlight[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .highlights.filter(
        (h) => h.is_active && (!sectionType || h.section_type === sectionType)
      )
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
});

export const getCourses = cache(async (featuredOnly = false): Promise<Course[]> => {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let q = supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (featuredOnly) q = q.eq("is_featured", true);
    const { data } = await q;
    return (data ?? []) as Course[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .courses.filter((c) => c.is_active && (!featuredOnly || c.is_featured))
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
});

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    return (data as Course) ?? null;
  }
  if (isLocalDevMode()) {
    return (
      readLocalDb().courses.find((c) => c.slug === slug && c.is_active) ?? null
    );
  }
  return null;
}

export async function getFaculty(): Promise<FacultyMember[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("faculty")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data ?? []) as FacultyMember[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .faculty.filter((f) => f.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
}

export async function getCertificates(): Promise<Certificate[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("certificates")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data ?? []) as Certificate[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .certificates.filter((c) => c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
}

export async function getGalleryItems(limit?: number): Promise<GalleryItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let q = supabase
      .from("gallery_items")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (limit) q = q.limit(limit);
    const { data } = await q;
    return (data ?? []) as GalleryItem[];
  }
  if (isLocalDevMode()) {
    const items = readLocalDb()
      .gallery_items.filter((g) => g.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
    return limit ? items.slice(0, limit) : items;
  }
  return [];
}

export async function getPublishedReviews(limit?: number): Promise<Review[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let q = supabase
      .from("reviews")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (limit) q = q.limit(limit);
    const { data } = await q;
    return (data ?? []) as Review[];
  }
  if (isLocalDevMode()) {
    const items = readLocalDb()
      .reviews.filter((r) => r.is_published)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return limit ? items.slice(0, limit) : items;
  }
  return [];
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("product_categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data ?? []) as ProductCategory[];
  }
  if (isLocalDevMode()) {
    return readLocalDb()
      .product_categories.filter((c) => c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  return [];
}

export async function getProducts(filters?: {
  categorySlug?: string;
  query?: string;
}): Promise<Product[]> {
  const qLower = filters?.query?.trim().toLowerCase() ?? "";

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let categoryId: string | undefined;
    if (filters?.categorySlug) {
      const { data: cat } = await supabase
        .from("product_categories")
        .select("id")
        .eq("slug", filters.categorySlug)
        .maybeSingle();
      if (!cat) return [];
      categoryId = cat.id;
    }

    let q = supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (categoryId) q = q.eq("category_id", categoryId);
    const { data } = await q;
    const rows = (data ?? []) as Product[];
    if (!qLower) return rows;
    return rows.filter(
      (p) =>
        p.name.toLowerCase().includes(qLower) ||
        p.short_description.toLowerCase().includes(qLower) ||
        p.description.toLowerCase().includes(qLower)
    );
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const cat = filters?.categorySlug
      ? db.product_categories.find((c) => c.slug === filters.categorySlug)
      : undefined;
    if (filters?.categorySlug && !cat) return [];

    return db.products
      .filter((p) => p.is_active)
      .filter((p) => !cat || p.category_id === cat.id)
      .filter(
        (p) =>
          !qLower ||
          p.name.toLowerCase().includes(qLower) ||
          p.short_description.toLowerCase().includes(qLower) ||
          p.description.toLowerCase().includes(qLower)
      )
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  }
  return [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    return (data as Product) ?? null;
  }
  if (isLocalDevMode()) {
    return (
      readLocalDb().products.find((p) => p.slug === slug && p.is_active) ?? null
    );
  }
  return null;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("blog_categories")
      .select("*")
      .order("sort_order", { ascending: true });
    return (data ?? []) as BlogCategory[];
  }
  if (isLocalDevMode()) {
    return [...readLocalDb().blog_categories].sort(
      (a, b) => a.sort_order - b.sort_order
    );
  }
  return [];
}

export async function getBlogPosts(filters?: {
  categorySlug?: string;
  query?: string;
}): Promise<BlogPost[]> {
  const qLower = filters?.query?.trim().toLowerCase() ?? "";

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    let categoryId: string | undefined;
    if (filters?.categorySlug) {
      const { data: cat } = await supabase
        .from("blog_categories")
        .select("id")
        .eq("slug", filters.categorySlug)
        .maybeSingle();
      if (!cat) return [];
      categoryId = cat.id;
    }

    let q = supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (categoryId) q = q.eq("category_id", categoryId);
    const { data } = await q;
    const rows = (data ?? []) as BlogPost[];
    if (!qLower) return rows;
    return rows.filter(
      (p) =>
        p.title.toLowerCase().includes(qLower) ||
        p.excerpt.toLowerCase().includes(qLower) ||
        p.tags.some((t) => t.toLowerCase().includes(qLower))
    );
  }

  if (isLocalDevMode()) {
    const db = readLocalDb();
    const cat = filters?.categorySlug
      ? db.blog_categories.find((c) => c.slug === filters.categorySlug)
      : undefined;
    if (filters?.categorySlug && !cat) return [];

    return db.blog_posts
      .filter((p) => p.status === "published")
      .filter((p) => !cat || p.category_id === cat.id)
      .filter(
        (p) =>
          !qLower ||
          p.title.toLowerCase().includes(qLower) ||
          p.excerpt.toLowerCase().includes(qLower) ||
          p.tags.some((t) => t.toLowerCase().includes(qLower))
      )
      .sort((a, b) =>
        (b.published_at ?? b.created_at).localeCompare(
          a.published_at ?? a.created_at
        )
      );
  }
  return [];
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    return (data as BlogPost) ?? null;
  }
  if (isLocalDevMode()) {
    return (
      readLocalDb().blog_posts.find(
        (p) => p.slug === slug && p.status === "published"
      ) ?? null
    );
  }
  return null;
}
