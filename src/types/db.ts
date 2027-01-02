export type AdminRole = "super_admin" | "editor";
export type HighlightSectionType =
  | "why_choose_us"
  | "project"
  | "stat"
  | "mission_pillar";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";
export type StudentStatus = "active" | "completed" | "dropped";
export type ResultStatus = "pass" | "fail" | "reappear" | "pending";
export type BlogStatus = "draft" | "published";
export type EnquirySource = "contact" | "course" | "general";
export type EnquiryStatus = "new" | "contacted" | "resolved" | "spam";

export interface ThemeColors {
  primary: string;
  primary_hover: string;
  accent: string;
  accent_hover: string;
  surface: string;
  ink: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  linkedin?: string;
  x?: string;
}

export interface HomeContent {
  hero_fallback_heading?: string;
  hero_fallback_subtitle?: string;
  about_eyebrow?: string;
  about_heading?: string;
  about_body?: string;
  why_heading?: string;
  why_subtitle?: string;
  courses_heading?: string;
  courses_subtitle?: string;
  projects_heading?: string;
  projects_subtitle?: string;
  reviews_heading?: string;
  reviews_subtitle?: string;
  gallery_heading?: string;
  gallery_subtitle?: string;
  contact_strip_heading?: string;
  contact_strip_body?: string;
}

export interface AboutContent {
  hero_title?: string;
  hero_subtitle?: string;
  story_heading?: string;
  story_body?: string;
  mission_heading?: string;
  mission_body?: string;
  image_url?: string;
}

export interface FooterContent {
  summary?: string;
  copyright?: string;
}

export interface SeoDefaults {
  title_template?: string;
  default_description?: string;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  tagline: string;
  domain_url: string;
  logo_url: string | null;
  logo_dark_url: string | null;
  favicon_url: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  working_hours: string;
  map_embed_url: string;
  map_link_url: string;
  socials: SocialLinks;
  theme_colors: ThemeColors;
  home_content: HomeContent;
  about_content: AboutContent;
  footer_content: FooterContent;
  seo_defaults: SeoDefaults;
  updated_at: string;
}

export interface HeroSlider {
  id: string;
  title: string;
  subtitle: string;
  badge_text: string;
  image_url: string;
  mobile_image_url: string | null;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Highlight {
  id: string;
  section_type: HighlightSectionType;
  title: string;
  subtitle: string;
  description: string;
  icon_name: string | null;
  image_url: string | null;
  link_url: string | null;
  meta: Record<string, string | number | boolean | null>;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FacultyMember {
  id: string;
  full_name: string;
  designation: string;
  qualifications: string;
  experience_years: number | null;
  bio: string;
  photo_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  certificate_code: string;
  description: string;
  image_url: string | null;
  issued_date: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CourseSyllabusModule {
  module: string;
  title: string;
  topics: string[];
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  full_description: string;
  duration: string;
  fee_amount: number | null;
  fee_currency: string;
  fee_note: string;
  syllabus: CourseSyllabusModule[];
  highlights: string[];
  thumbnail_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  album: string;
  caption: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  student_name: string;
  course_label: string;
  rating: number;
  comment: string;
  photo_url: string | null;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  sku: string | null;
  short_description: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  currency: string;
  stock_qty: number;
  image_urls: string[];
  specs: Record<string, string>;
  seo_title: string | null;
  seo_description: string | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  notes: string;
  total_amount: number;
  currency: string;
  status: OrderStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Student {
  id: string;
  sr_no?: string;
  roll_number: string;
  full_name: string;
  father_name: string;
  date_of_birth: string;
  email: string;
  phone: string;
  address: string;
  gender?: string;
  aadhaar_last4?: string;
  registration_no?: string;
  certification_no?: string;
  course_duration?: string;
  grade?: string;
  photo_path: string | null;
  course_id: string | null;
  batch_name: string;
  enrollment_date: string | null;
  status: StudentStatus;
  created_at: string;
  updated_at: string;
}

export interface ResultSubjectMark {
  subject: string;
  max_marks: number;
  obtained_marks: number;
}

export interface ExamResult {
  id: string;
  student_id: string;
  course_id: string | null;
  exam_name: string;
  exam_session: string;
  marks: ResultSubjectMark[];
  total_marks: number;
  obtained_marks: number;
  percentage: number;
  grade: string;
  result_status: ResultStatus;
  certificate_number: string | null;
  issue_date: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicResultLookup {
  result_id: string;
  roll_number: string;
  student_name: string;
  father_name: string;
  photo_url: string | null;
  course_title: string;
  exam_name: string;
  exam_session: string;
  marks: ResultSubjectMark[];
  total_marks: number;
  obtained_marks: number;
  percentage: number;
  grade: string;
  result_status: ResultStatus;
  certificate_number: string | null;
  issue_date: string | null;
  pdf_token?: string;
  certificate_token?: string | null;
}

export interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  photo_path: string | null;
  role_title: string;
  department: string;
  email: string;
  phone: string;
  joining_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicEmployeeVerification {
  employee_id: string;
  full_name: string;
  photo_url: string | null;
  role_title: string;
  is_active: boolean;
}

export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  created_at: string;
}

export interface BlogPost {
  id: string;
  category_id: string | null;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  cover_image_url: string | null;
  author_name: string;
  tags: string[];
  seo_title: string | null;
  seo_description: string | null;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Enquiry {
  id: string;
  source_type: EnquirySource;
  course_id: string | null;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}
