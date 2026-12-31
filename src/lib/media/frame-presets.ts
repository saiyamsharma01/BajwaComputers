export type FrameFitMode = "cover" | "contain" | "auto";

export interface FramePreset {
  key: string;
  label: string;
  width: number;
  height: number;
  aspectClass: string;
  defaultFit: FrameFitMode;
  roundGuide?: boolean;
  defaultBg?: string;
}

export const FRAME_PRESETS: Record<string, FramePreset> = {
  hero_desktop: {
    key: "hero_desktop",
    label: "Hero Banner (16:9)",
    width: 1600,
    height: 900,
    aspectClass: "aspect-video",
    defaultFit: "cover",
    defaultBg: "#06182a",
  },
  hero_mobile: {
    key: "hero_mobile",
    label: "Mobile Banner (3:4)",
    width: 900,
    height: 1200,
    aspectClass: "aspect-[3/4]",
    defaultFit: "cover",
    defaultBg: "#06182a",
  },
  service_card: {
    key: "service_card",
    label: "Service Card (1:1 Square)",
    width: 800,
    height: 800,
    aspectClass: "aspect-square",
    defaultFit: "auto",
    defaultBg: "#ffffff",
  },
  course_thumb: {
    key: "course_thumb",
    label: "Course Cover (16:10)",
    width: 960,
    height: 600,
    aspectClass: "aspect-[16/10]",
    defaultFit: "cover",
    defaultBg: "#f4f6f9",
  },
  product_card: {
    key: "product_card",
    label: "Product Photo (1:1 Square)",
    width: 900,
    height: 900,
    aspectClass: "aspect-square",
    defaultFit: "auto",
    defaultBg: "#ffffff",
  },
  gallery_photo: {
    key: "gallery_photo",
    label: "Gallery Photo (4:3)",
    width: 1200,
    height: 900,
    aspectClass: "aspect-[4/3]",
    defaultFit: "cover",
    defaultBg: "#f4f6f9",
  },
  blog_cover: {
    key: "blog_cover",
    label: "Blog Cover (16:9)",
    width: 1200,
    height: 675,
    aspectClass: "aspect-video",
    defaultFit: "cover",
    defaultBg: "#f4f6f9",
  },
  certificate: {
    key: "certificate",
    label: "Certificate (4:3 Full Fit)",
    width: 1200,
    height: 900,
    aspectClass: "aspect-[4/3]",
    defaultFit: "contain",
    defaultBg: "#ffffff",
  },
  avatar_round: {
    key: "avatar_round",
    label: "Portrait Photo (1:1 Round)",
    width: 600,
    height: 600,
    aspectClass: "aspect-square",
    defaultFit: "cover",
    roundGuide: true,
    defaultBg: "#f4f6f9",
  },
  brand_logo: {
    key: "brand_logo",
    label: "Brand Logo (Full Fit)",
    width: 800,
    height: 320,
    aspectClass: "aspect-[5/2]",
    defaultFit: "contain",
    defaultBg: "#ffffff",
  },
};

export function resolveFramePreset(
  resourceKey: string,
  fieldName: string,
  explicitKey?: string
): FramePreset {
  if (explicitKey && FRAME_PRESETS[explicitKey]) {
    return FRAME_PRESETS[explicitKey];
  }
  if (resourceKey === "sliders") {
    return fieldName === "mobile_image_url"
      ? FRAME_PRESETS.hero_mobile
      : FRAME_PRESETS.hero_desktop;
  }
  if (resourceKey === "highlights") return FRAME_PRESETS.service_card;
  if (resourceKey === "courses") return FRAME_PRESETS.course_thumb;
  if (resourceKey === "products") return FRAME_PRESETS.product_card;
  if (resourceKey === "gallery") return FRAME_PRESETS.gallery_photo;
  if (resourceKey === "blog") return FRAME_PRESETS.blog_cover;
  if (resourceKey === "certificates") return FRAME_PRESETS.certificate;
  if (
    resourceKey === "students" ||
    resourceKey === "employees" ||
    resourceKey === "faculty" ||
    resourceKey === "reviews"
  ) {
    return FRAME_PRESETS.avatar_round;
  }
  if (fieldName.includes("logo")) return FRAME_PRESETS.brand_logo;
  return FRAME_PRESETS.service_card;
}

/**
 * Decides whether an image should fill (cover) or fit (contain) inside the target frame
 * so posters, tall portraits, and certificates never lose text or edges.
 */
export function computeAutoFit(
  naturalWidth: number,
  naturalHeight: number,
  targetWidth: number,
  targetHeight: number,
  threshold = 1.38
): "cover" | "contain" {
  if (naturalWidth <= 0 || naturalHeight <= 0 || targetWidth <= 0 || targetHeight <= 0) {
    return "cover";
  }
  const srcRatio = naturalWidth / naturalHeight;
  const dstRatio = targetWidth / targetHeight;
  const mismatch = Math.max(srcRatio / dstRatio, dstRatio / srcRatio);
  return mismatch > threshold ? "contain" : "cover";
}

/**
 * Returns true if Next.js <Image> optimization can safely load this URL without crashing.
 */
export function isNextImageOptimizable(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const { hostname, protocol } = new URL(src);
    if (protocol !== "https:") return false;
    return (
      hostname.endsWith(".supabase.co") ||
      hostname.endsWith(".supabase.in") ||
      hostname === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}
