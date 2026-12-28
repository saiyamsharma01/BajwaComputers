import crypto from "crypto";
import fs from "fs";
import path from "path";
import type {
  AuditLog,
  BlogCategory,
  BlogPost,
  Certificate,
  Course,
  Employee,
  Enquiry,
  ExamResult,
  FacultyMember,
  GalleryItem,
  HeroSlider,
  Highlight,
  Order,
  OrderItem,
  Product,
  ProductCategory,
  Review,
  SiteSettings,
  Student,
} from "@/types/db";

export interface LocalDbShape {
  site_settings: SiteSettings;
  hero_sliders: HeroSlider[];
  highlights: Highlight[];
  faculty: FacultyMember[];
  certificates: Certificate[];
  courses: Course[];
  gallery_items: GalleryItem[];
  reviews: Review[];
  product_categories: ProductCategory[];
  products: Product[];
  orders: Order[];
  order_items: OrderItem[];
  students: Student[];
  results: ExamResult[];
  employees: Employee[];
  blog_categories: BlogCategory[];
  blog_posts: BlogPost[];
  enquiries: Enquiry[];
  audit_logs: AuditLog[];
}

const STORE_DIR = path.join(process.cwd(), ".local-dev");
const STORE_PATH = path.join(STORE_DIR, "store.json");

function createInitialStore(): LocalDbShape {
  const now = new Date().toISOString();
  return {
    site_settings: {
      id: "00000000-0000-4000-8000-000000000001",
      brand_name: "Bajwa Computers",
      tagline: "Practical computer education and career-ready training in Batala",
      domain_url: "https://www.bajwacomputers.in",
      logo_url: null,
      logo_dark_url: null,
      favicon_url: null,
      phone: "+91 99151 63980",
      whatsapp: "919915163980",
      email: "info@bajwacomputers.in",
      address: "South City Phase - 1, Umarpura, Batala, Punjab 143505, India",
      working_hours: "Monday – Saturday: 8:00 AM – 7:00 PM",
      map_embed_url:
        "https://maps.google.com/maps?q=South%20City%20Phase%201%20Umarpura%20Batala%20Punjab%20143505&t=&z=15&ie=UTF8&iwloc=&output=embed",
      map_link_url:
        "https://maps.google.com/?q=South+City+Phase+1+Umarpura+Batala+Punjab+143505",
      socials: {},
      theme_colors: {
        primary: "#0f2a47",
        primary_hover: "#173c63",
        accent: "#d97706",
        accent_hover: "#b45309",
        surface: "#f8fafc",
        ink: "#0f172a",
      },
      home_content: {
        hero_fallback_heading: "Build practical digital skills for your career",
        hero_fallback_subtitle:
          "Structured, instructor-led computer training in Batala across office applications, accounting, digital marketing, web design, graphics, and 3D animation.",
        about_eyebrow: "About the Institute",
        about_heading: "Focused on hands-on computer education",
        about_body:
          "Bajwa Computers provides structured classroom training and practical lab sessions in Umarpura, Batala. Every program pairs guided instruction with real software practice so learners can apply their skills confidently in offices, businesses, and creative roles.",
        why_heading: "Why students choose our training",
        why_subtitle: "Clear curricula, guided lab time, and direct faculty support.",
        courses_heading: "Training Programs",
        courses_subtitle:
          "Explore our core courses and open any program for duration, fee details, syllabus, and enquiry.",
        projects_heading: "Practical Work & Projects",
        projects_subtitle: "Project highlights published directly by our instructors.",
        reviews_heading: "Student Reviews",
        reviews_subtitle: "Verified feedback submitted by enrolled students.",
        gallery_heading: "Campus Gallery",
        gallery_subtitle: "Moments from our classrooms, labs, and workshops.",
        contact_strip_heading: "Ready to start learning?",
        contact_strip_body:
          "Reach out for upcoming batch timings, fee structure, or a quick counselling call.",
      },
      about_content: {
        hero_title: "About Bajwa Computers",
        hero_subtitle:
          "A dedicated computer coaching and vocational training institute in South City Phase - 1, Umarpura, Batala.",
        story_heading: "Our Story",
        story_body:
          "Bajwa Computers serves learners in Batala and nearby areas with accessible, practical computer education. From first-time computer users to students preparing for accounting, marketing, web, and design roles, our batches emphasize steady practice and personal attention.",
        mission_heading: "Our Mission",
        mission_body:
          "To deliver clear, up-to-date software training with practical lab exposure, transparent verification systems for student results and staff credentials, and supportive guidance from enrolment through completion.",
      },
      footer_content: {
        summary:
          "Practical computer training institute in Batala offering diploma and certificate courses with verifiable student results.",
        copyright: "Bajwa Computers. All rights reserved.",
      },
      seo_defaults: {
        title_template: "%s | Bajwa Computers",
        default_description:
          "Bajwa Computers in Batala, Punjab offers practical courses in Computer Basics, Digital Marketing, Tally, Web Design, Photoshop, and 3D Animation.",
      },
      updated_at: now,
    },
    hero_sliders: [],
    highlights: [
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "Structured Lab Sessions",
        subtitle: "",
        description:
          "Dedicated practical computer time alongside guided classroom explanation.",
        icon_name: "Monitor",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "Updated Syllabi",
        subtitle: "",
        description:
          "Course modules organized around current office, accounting, web, and design tools.",
        icon_name: "BookOpen",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "Small Focused Batches",
        subtitle: "",
        description:
          "Direct instructor guidance so every learner can ask questions and build confidence.",
        icon_name: "Users",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "Verifiable Records",
        subtitle: "",
        description:
          "Online student result checking with PDF marksheet download and employee ID verification.",
        icon_name: "ShieldCheck",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "mission_pillar",
        title: "Hands-On Practice",
        subtitle: "",
        description: "Every concept is reinforced with real software exercises.",
        icon_name: "Laptop",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "mission_pillar",
        title: "Career Relevance",
        subtitle: "",
        description:
          "Training mapped to real office, commerce, marketing, and creative tasks.",
        icon_name: "Briefcase",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "mission_pillar",
        title: "Transparent Verification",
        subtitle: "",
        description:
          "Secure, privacy-first online result and staff verification portals.",
        icon_name: "BadgeCheck",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    faculty: [],
    certificates: [],
    courses: [
      {
        id: "10000000-0000-4000-8000-000000000001",
        slug: "computer-basics",
        title: "Computer Basics",
        category: "Foundation",
        short_description:
          "Essential computer literacy covering Windows, MS Office, internet skills, and everyday productivity.",
        full_description:
          "Designed for beginners, students, and office professionals who want confident command over desktop computing, document formatting, spreadsheets, presentations, email, and safe internet usage.",
        duration: "3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Computer Fundamentals & Operating System",
            topics: [
              "Hardware & software basics",
              "Windows desktop, file & folder management",
              "System settings and basic troubleshooting",
            ],
          },
          {
            module: "Module 2",
            title: "Microsoft Word",
            topics: [
              "Document formatting and styles",
              "Tables, mail merge, headers & footers",
              "Print layout and PDF export",
            ],
          },
          {
            module: "Module 3",
            title: "Microsoft Excel",
            topics: [
              "Formulas, functions & cell referencing",
              "Charts, sorting, filtering & data validation",
              "Basic office reporting sheets",
            ],
          },
          {
            module: "Module 4",
            title: "PowerPoint & Internet Skills",
            topics: [
              "Slide design and presentations",
              "Email etiquette, cloud storage & online forms",
              "Digital safety fundamentals",
            ],
          },
        ],
        highlights: [
          "Hands-on lab practice every session",
          "Beginner-friendly pace",
          "Certificate upon exam completion",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000002",
        slug: "digital-marketing",
        title: "Digital Marketing",
        category: "Marketing",
        short_description:
          "Practical training in SEO, social media marketing, paid ads, content strategy, and analytics.",
        full_description:
          "Learn how businesses build visibility and generate leads online through search optimization, social media campaigns, local business listings, email outreach, and performance measurement.",
        duration: "3–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Digital Marketing Foundations",
            topics: [
              "Online customer journey",
              "Brand positioning & content planning",
              "Website & landing page essentials",
            ],
          },
          {
            module: "Module 2",
            title: "Search Engine Optimization (SEO)",
            topics: [
              "Keyword research & search intent",
              "On-page optimization & technical basics",
              "Local SEO and Google Business Profile",
            ],
          },
          {
            module: "Module 3",
            title: "Social Media & Content Marketing",
            topics: [
              "Instagram, Facebook & YouTube strategies",
              "Creative briefs and campaign calendars",
              "Community management basics",
            ],
          },
          {
            module: "Module 4",
            title: "Paid Advertising & Analytics",
            topics: [
              "Search & social ad structure",
              "Budgeting, targeting & A/B testing",
              "Measuring traffic, conversions & ROI",
            ],
          },
        ],
        highlights: [
          "Campaign-focused practical exercises",
          "Local and business marketing focus",
          "Guided portfolio assignment",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000003",
        slug: "tally",
        title: "Tally",
        category: "Accounting",
        short_description:
          "Computerized accounting covering company creation, vouchers, inventory, GST entries, and reporting.",
        full_description:
          "Built for commerce students, business owners, and aspiring accountants seeking practical experience managing day-to-day ledgers, invoicing, GST compliance workflows, and financial statements in Tally.",
        duration: "3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Accounting Basics & Setup",
            topics: [
              "Company creation & configuration",
              "Groups, ledgers & chart of accounts",
              "Opening balances and security controls",
            ],
          },
          {
            module: "Module 2",
            title: "Vouchers & Day-to-Day Entries",
            topics: [
              "Payment, receipt, contra & journal vouchers",
              "Sales and purchase invoicing",
              "Bank reconciliation basics",
            ],
          },
          {
            module: "Module 3",
            title: "Inventory & GST Workflows",
            topics: [
              "Stock groups, units & godowns",
              "GST setup, tax ledgers & invoice generation",
              "E-way bill & return preparation concepts",
            ],
          },
          {
            module: "Module 4",
            title: "Financial Reports",
            topics: [
              "Trial balance & day book",
              "Profit & loss statement and balance sheet",
              "Data backup, export & audit review",
            ],
          },
        ],
        highlights: [
          "Practical voucher entry drills",
          "GST billing workflow coverage",
          "Ideal for commerce and office roles",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000004",
        slug: "web-design",
        title: "Web Design",
        category: "Development",
        short_description:
          "Build clean, responsive websites using modern HTML, CSS, JavaScript, and layout best practices.",
        full_description:
          "Master the structure, styling, and interactivity behind modern mobile-responsive websites—from planning layouts and typography to publishing accessible, fast-loading pages.",
        duration: "4–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Web Foundations & HTML5",
            topics: [
              "How the web works",
              "Semantic HTML elements & accessibility",
              "Forms, tables & media embedding",
            ],
          },
          {
            module: "Module 2",
            title: "Modern CSS & Responsive Layout",
            topics: [
              "Flexbox, CSS Grid & spacing systems",
              "Typography, color & visual hierarchy",
              "Mobile-first media queries",
            ],
          },
          {
            module: "Module 3",
            title: "JavaScript Interactivity",
            topics: [
              "Variables, functions & DOM manipulation",
              "Events, form validation & UI states",
              "Working with JSON and APIs",
            ],
          },
          {
            module: "Module 4",
            title: "Project & Deployment",
            topics: [
              "Building a complete multi-page site",
              "Image optimization & basic SEO",
              "Domain, hosting & launch checklist",
            ],
          },
        ],
        highlights: [
          "Mobile-first project workflow",
          "Real browser debugging practice",
          "Portfolio-ready final project",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000005",
        slug: "photoshop",
        title: "Photoshop",
        category: "Design",
        short_description:
          "Image editing, photo retouching, social media creatives, banners, and print-ready graphic design.",
        full_description:
          "Develop practical visual design skills in Adobe Photoshop—covering layers, selections, masking, typography, color correction, poster layouts, and exporting crisp graphics for web and print.",
        duration: "2–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Workspace, Layers & Selections",
            topics: [
              "Canvas sizes, resolution & color modes",
              "Layers, blend modes & smart objects",
              "Precision selection tools & paths",
            ],
          },
          {
            module: "Module 2",
            title: "Masking & Retouching",
            topics: [
              "Layer masks & non-destructive editing",
              "Color correction & lighting adjustments",
              "Object removal & portrait cleanup",
            ],
          },
          {
            module: "Module 3",
            title: "Typography & Marketing Graphics",
            topics: [
              "Social media posts, flyers & banners",
              "Logo mockups & visual alignment",
              "Working with templates and grids",
            ],
          },
          {
            module: "Module 4",
            title: "Print & Web Export",
            topics: [
              "CMYK vs RGB color preparation",
              "Bleed, margins & print-ready PDF",
              "Optimized PNG, JPEG & WebP export",
            ],
          },
        ],
        highlights: [
          "Non-destructive editing habits",
          "Social & print creative practice",
          "Guided critique sessions",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 5,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000006",
        slug: "3d-animation",
        title: "3D Animation",
        category: "Design",
        short_description:
          "Introduction to 3D modeling, texturing, lighting, camera framing, and basic keyframe animation.",
        full_description:
          "Explore the core pipeline of 3D creation—from blocking shapes and clean modeling to applying materials, setting studio lighting, animating objects, and rendering finished scenes.",
        duration: "6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact institute for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "3D Workspace & Modeling",
            topics: [
              "Navigation, viewports & coordinate axes",
              "Primitive & polygon modeling basics",
              "Scene hierarchy & clean geometry",
            ],
          },
          {
            module: "Module 2",
            title: "Materials & Texturing",
            topics: [
              "UV unwrapping fundamentals",
              "PBR shaders, roughness & reflections",
              "Applying image textures",
            ],
          },
          {
            module: "Module 3",
            title: "Lighting & Cameras",
            topics: [
              "Three-point & environment lighting",
              "Camera focal length & framing",
              "Composition principles",
            ],
          },
          {
            module: "Module 4",
            title: "Animation & Rendering",
            topics: [
              "Keyframes, timing & graph editor",
              "Simple camera & object motion",
              "Render settings & final video output",
            ],
          },
        ],
        highlights: [
          "Step-by-step 3D pipeline coverage",
          "Practical scene-building assignments",
          "Final rendered showcase project",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 6,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    gallery_items: [],
    reviews: [],
    product_categories: [],
    products: [],
    orders: [],
    order_items: [],
    students: [],
    results: [],
    employees: [],
    blog_categories: [],
    blog_posts: [],
    enquiries: [],
    audit_logs: [],
  };
}

export function readLocalDb(): LocalDbShape {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seeded = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  return JSON.parse(raw) as LocalDbShape;
}

export function writeLocalDb(data: LocalDbShape): void {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function appendLocalAudit(
  db: LocalDbShape,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  db.audit_logs.unshift({
    id: crypto.randomUUID(),
    admin_user_id: "local-dev-admin",
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
    created_at: new Date().toISOString(),
  });
  if (db.audit_logs.length > 200) db.audit_logs.length = 200;
}
