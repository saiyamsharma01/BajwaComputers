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
      tagline: "Computer Center, Training Institute & Internet Cafe in Batala",
      domain_url: "https://www.bajwacomputers.in",
      logo_url: "/images/bajwa-logo.png",
      logo_dark_url: "/images/bajwa-logo.png",
      favicon_url: "/images/bajwa-logo.png",
      phone: "+91 99151 63980",
      whatsapp: "919915163980",
      email: "info@bajwacomputers.in",
      address: "South City Phase - 1, Umarpura, Batala, Punjab 143505",
      working_hours: "Mon - Sat: 8:00 AM - 7:00 PM",
      map_embed_url:
        "https://maps.google.com/maps?q=South%20City%20Phase%201%20Umarpura%20Batala%20Punjab%20143505&t=&z=15&ie=UTF8&iwloc=&output=embed",
      map_link_url:
        "https://maps.google.com/?q=South+City+Phase+1+Umarpura+Batala+Punjab+143505",
      socials: {
        facebook: "https://www.facebook.com/bajwacomputers.in/",
        instagram: "https://www.instagram.com/bajwa_computers/",
      },
      theme_colors: {
        primary: "#051c33",
        primary_hover: "#0d2e4f",
        accent: "#d97706",
        accent_hover: "#b45309",
        surface: "#f8fafc",
        ink: "#0f172a",
      },
      home_content: {
        hero_fallback_heading: "Welcome To Bajwa Computer Institute In Batala",
        hero_fallback_subtitle:
          "We are creative, ambitious and ready for challenges! Practical training across Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation with international certifications.",
        about_eyebrow: "// about bajwa computers",
        about_heading: "Welcome To Bajwa Computer Institute In Batala",
        about_body:
          "Bajwa Computers is a coaching center that links with all fields such as Engineering, Medical, Commerce, Arts, and Designing. We provide students with strong practical knowledge and certifications for each course they opt. Specializing in Web Design, Digital Marketing, Accounts (Tally), and 3D Animation, we offer quality training at affordable fees so every student can build the career they dream of.",
        why_heading: "Why Choose Us",
        why_subtitle:
          "We develop skills for international certification with renewed technology and Smart Lab+ practical training.",
        courses_heading: "Our Online & Offline Courses",
        courses_subtitle:
          "Explore our core programs and open any course for duration, fee details, syllabus, and enquiry.",
        projects_heading: "Introduce Our Projects",
        projects_subtitle:
          "Selected project categories and practical work areas at Bajwa Computers.",
        reviews_heading: "What Our Students Say",
        reviews_subtitle:
          "Real feedback from students who completed training at Bajwa Computers.",
        gallery_heading: "Inside Bajwa Computers",
        gallery_subtitle:
          "A look at our center at South City Phase - 1, Umarpura, Batala.",
        contact_strip_heading: "Ready to Get Started?",
        contact_strip_body:
          "Give us a call or drop by anytime — we endeavour to answer all enquiries within 24 hours on business days.",
      },
      about_content: {
        hero_title: "Your Learning Partner",
        hero_subtitle:
          "We are creative, ambitious and ready for challenges! South City Phase - 1, Umarpura, Batala, Punjab 143505.",
        story_heading: "About Bajwa Computers",
        story_body:
          "Our programs are designed and directly linked to the needs of corporate and office workflows, ensuring our students receive practical, industry-relevant training and education. We are devoted to excellence in teaching and learning, and our classrooms use interactive e-learning content with rich multimedia features that make concepts easy to understand.",
        mission_heading: "Smart Lab+ Methodology",
        mission_body:
          "Our experienced faculty and Smart Lab+ methodology emphasize practical learning, individual attention, and collaborative sessions—ensuring a supportive, holistic learning environment for every student.",
      },
      footer_content: {
        summary:
          "Bajwa Computers — Computer Center, Training Institute & Internet Cafe in South City Phase - 1, Umarpura, Batala.",
        copyright:
          "Bajwa Computers by Renew Coder PVT LTD. All Rights Reserved.",
      },
      seo_defaults: {
        title_template: "%s | Bajwa Computers",
        default_description:
          "Bajwa Computers in South City Phase - 1, Umarpura, Batala offers practical courses in Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation.",
      },
      updated_at: now,
    },
    hero_sliders: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        title: "Welcome To Bajwa Computer Institute In Batala",
        subtitle:
          "Practical training in Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation at affordable fees.",
        badge_text: "Smart Lab+ Training",
        image_url: "/images/campus-1.jpg",
        mobile_image_url: null,
        primary_cta_label: "Explore Courses",
        primary_cta_href: "/courses",
        secondary_cta_label: "Check Result",
        secondary_cta_href: "/check-result",
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "20000000-0000-4000-8000-000000000002",
        title: "Your Learning Partner for Career-Ready Skills",
        subtitle:
          "Interactive e-learning classrooms, individual faculty attention, and verifiable online student results & employee ID checks.",
        badge_text: "Umarpura, Batala",
        image_url: "/images/campus-2.jpg",
        mobile_image_url: null,
        primary_cta_label: "Contact Us",
        primary_cta_href: "/contact",
        secondary_cta_label: "Verify Employee",
        secondary_cta_href: "/verify-employee",
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    highlights: [
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "International Certification",
        subtitle: "Experience",
        description:
          "We develop skills for international certification across office, accounting, web, and creative courses.",
        icon_name: "Award",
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
        title: "Renewed Technology",
        subtitle: "Technology",
        description:
          "Study by renewed technology inside interactive e-learning multimedia classrooms.",
        icon_name: "Monitor",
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
        title: "Smart Lab+ Practice",
        subtitle: "Individual Training",
        description:
          "Emphasis on hands-on lab sessions, individual training, and collaborative learning.",
        icon_name: "Laptop",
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
        title: "Verifiable Portals",
        subtitle: "Transparency",
        description:
          "Online student exam result checking with PDF marksheet download and employee ID verification.",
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
        title: "Our Mission",
        subtitle: "",
        description:
          "To equip students from Engineering, Medical, Commerce, Arts, and Designing backgrounds with practical computer skills and affordable certification.",
        icon_name: "Target",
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
        title: "Our Philosophy",
        subtitle: "",
        description:
          "Every learner deserves patient, step-by-step instruction paired with real lab practice so concepts become second nature.",
        icon_name: "Lightbulb",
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
        title: "Our Vision",
        subtitle: "",
        description:
          "To be Batala's trusted learning partner for digital literacy, accounting, marketing, web development, and design careers.",
        icon_name: "Compass",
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
        section_type: "mission_pillar",
        title: "Our Strategy",
        subtitle: "",
        description:
          "Combine Smart Lab+ practical sessions, updated software curricula, and supportive faculty mentoring from enrolment through placement.",
        icon_name: "TrendingUp",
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
        section_type: "project",
        title: "eCommerce Website",
        subtitle: "Design • Ideas",
        description:
          "Full responsive storefront planning, catalog structure, and checkout workflow design.",
        icon_name: "Globe",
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
        section_type: "project",
        title: "Basics Project",
        subtitle: "Design • Development",
        description:
          "Practical office documentation, spreadsheet reporting, and presentation portfolios.",
        icon_name: "Laptop",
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
        section_type: "project",
        title: "Social Media App",
        subtitle: "Design • Technology",
        description:
          "Content strategy, brand creatives, and digital campaign interfaces.",
        icon_name: "Sparkles",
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
        section_type: "project",
        title: "App for Virtual Reality",
        subtitle: "Design • Ideas",
        description:
          "Creative 3D visualization and interactive design concepts.",
        icon_name: "Layers",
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
        section_type: "project",
        title: "Analysis of Security",
        subtitle: "Ideas • Technology",
        description:
          "Digital safety fundamentals and responsible internet practices.",
        icon_name: "ShieldCheck",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 5,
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
          "A step-by-step process of learning computer skills and practical computer knowledge covering basics to advanced concepts.",
        full_description:
          "Basic Computer Course: A step-by-step process of learning and teaching computer skills and practical computer knowledge. Covers Windows, MS Office, internet skills, and everyday productivity—ideal for students, beginners, and office roles.",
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
          "Hands-on Smart Lab+ practice every session",
          "Beginner-friendly individual training",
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
          "The marketing of products or services using digital technologies all over the Internet—SEO, social media, and campaigns.",
        full_description:
          "Advanced Digital Marketing training in Batala covering SEO, social media marketing, paid advertising, content planning, Google Business Profile, and campaign measurement.",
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
          "Computerized accounting (Tally) with individual training covering ledgers, vouchers, inventory, GST entries, and reports.",
        full_description:
          "Built for commerce students, business owners, and aspiring accountants seeking practical individual training in Tally—day-to-day ledgers, invoicing, GST compliance workflows, and financial statements.",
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
          "Individual practical training",
          "GST billing workflow coverage",
          "Ideal for commerce and accounting careers",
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
          "Build clean, mobile-responsive websites with HTML, CSS, Bootstrap concepts, JavaScript, and modern layout techniques.",
        full_description:
          "Specialization program in Web Design at Bajwa Computers covering semantic HTML5, responsive CSS/Bootstrap layouts, JavaScript interactivity, and deploying fast, mobile-friendly websites.",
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
            title: "Modern CSS & Bootstrap Concepts",
            topics: [
              "Flexbox, CSS Grid & Bootstrap layouts",
              "Typography, color & visual hierarchy",
              "Mobile-first responsive design",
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
          "Basics to advanced responsive concepts",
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
          "Photoshop courses dealing with image editing, creation, retouching, social media creatives, and graphic design.",
        full_description:
          "Hands-on Adobe Photoshop training dealing with editing, creation, masking, typography, color correction, marketing graphics, and print/web export.",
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
          "Specialized training in 3D modeling, materials, lighting, camera framing, and keyframe animation.",
        full_description:
          "Core 3D Animation specialization at Bajwa Computers—from blocking shapes and polygon modeling to applying materials, lighting studio scenes, animating objects, and rendering final output.",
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
    gallery_items: [
      {
        id: "30000000-0000-4000-8000-000000000001",
        title: "Bajwa Computers Center & Front Desk",
        album: "Center",
        caption: "South City Phase - 1, Umarpura, Batala — Computer Center & Internet Cafe",
        image_url: "/images/campus-1.jpg",
        sort_order: 1,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000002",
        title: "Student Service & Accessories Counter",
        album: "Center",
        caption: "Student assistance, documentation, printing, and computer accessories at Bajwa Computers",
        image_url: "/images/campus-2.jpg",
        sort_order: 2,
        is_active: true,
        created_at: now,
      },
    ],
    reviews: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        student_name: "Rajinder Singh",
        course_label: "Student",
        rating: 5,
        comment:
          "This institute is best for learning easily any computer studies. The teachers here explain very briefly and easily. Must visit once before choosing your career.",
        photo_url: null,
        is_verified: true,
        is_published: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        student_name: "Maninder Sandhu",
        course_label: "Student",
        rating: 5,
        comment:
          "I specially recommend this institute to everyone for doing any course in computer line. The teachers are very supportive with nice nature and positive vibes. Must visit once before choosing your career.",
        photo_url: null,
        is_verified: true,
        is_published: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "40000000-0000-4000-8000-000000000003",
        student_name: "Nav Babal",
        course_label: "Tally Accounts",
        rating: 5,
        comment:
          "I suggest to all that if you want to learn tally accounts simply go at Perfect Bajwa Computer Institute. The best part was individual training. Good opportunity for having a great career in accounting field. I am specially thankful to Bajwa Sir.",
        photo_url: null,
        is_verified: true,
        is_published: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "40000000-0000-4000-8000-000000000004",
        student_name: "Vishaljeet Singh Sohi",
        course_label: "Computer Basics",
        rating: 5,
        comment:
          "The experience of learning in this institute is really good. I have joined the Computer basics course and am doing well. Trainer knowledge is excellent and with this course I got useful knowledge. Course was practical and informative.",
        photo_url: null,
        is_verified: true,
        is_published: true,
        created_at: now,
        updated_at: now,
      },
    ],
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
