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
      tagline: "Computer Center, Cyber Cafe, Printing & Digital Services in Batala",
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
        primary: "#04152d",
        primary_hover: "#0b3d78",
        accent: "#1565d8",
        accent_hover: "#0e4fb0",
        surface: "#f0f5fc",
        ink: "#07162a",
      },
      home_content: {
        hero_fallback_heading:
          "Bajwa Computers — Training, Cyber Cafe & Digital Services",
        hero_fallback_subtitle:
          "ISO 9001-2015 certified computer center in Batala offering Advance Basic, DCA/ADCA, MS Word, Internet, Photoshop, Typing (Hindi, English, Punjabi), Computer Programming (HTML, CSS, JS, Python), and AI courses — alongside photostat, printout, spiral binding, lamination & complete govt. online services.",
        about_eyebrow: "// about bajwa computers",
        about_heading: "Computer Training, Printing & Cyber Cafe Under One Roof",
        about_body:
          "Bajwa Computers serves students, job seekers, and families across Batala from South City Phase - 1, Umarpura. We combine practical computer coaching—from fundamentals and multilingual typing to programming and AI—with everyday printing, binding, lamination, and reliable online government form services.",
        why_heading: "Why People Trust Bajwa Computers",
        why_subtitle:
          "Practical Smart Lab+ coaching, transparent records, and fast digital counter support.",
        courses_heading: "Computer Courses & Training",
        courses_subtitle:
          "Explore our core computer education programs—open any course for duration, syllabus, and batch enquiry.",
        projects_heading: "Cyber Cafe, Printing & Online Services",
        projects_subtitle:
          "Document services and complete government online applications handled accurately at our counter.",
        reviews_heading: "What Our Students Say",
        reviews_subtitle:
          "Real feedback from students who completed training at Bajwa Computers.",
        gallery_heading: "Inside Bajwa Computers",
        gallery_subtitle:
          "A look at our center at South City Phase - 1, Umarpura, Batala.",
        contact_strip_heading: "Need a Course or Online Form Help?",
        contact_strip_body:
          "Call, WhatsApp, or visit our desk in Umarpura, Batala — we are open Monday to Saturday, 8:00 AM to 7:00 PM.",
      },
      about_content: {
        hero_title: "Your Learning & Digital Services Partner",
        hero_subtitle:
          "ISO 9001-2015 certified Computer Center, Cyber Cafe & Document Desk in South City Phase - 1, Umarpura, Batala.",
        story_heading: "About Bajwa Computers",
        story_body:
          "Bajwa Computers is a trusted computer coaching center and cyber cafe in Batala. Whether you are building career-ready skills in DCA/ADCA, Typing, Photoshop, Programming, and AI—or need quick photostat, printout, spiral binding, lamination, Passport, Aadhaar, PAN, PF, Pension, Ayushman Card, Licence, or exam form assistance—we handle it cleanly with personal attention.",
        mission_heading: "Smart Lab+ & Accurate Service",
        mission_body:
          "In the classroom, our faculty focus on hands-on lab practice and individual training so every student gains real confidence. At the service desk, we prioritize accuracy, privacy, and timely document processing.",
      },
      footer_content: {
        summary:
          "ISO 9001-2015 certified Computer Center, Cyber Cafe, Printing & Online Govt. Services in South City Phase - 1, Umarpura, Batala.",
        copyright: "Bajwa Computers by DEVNXY PVTLTD. All Rights Reserved.",
      },
      seo_defaults: {
        title_template: "%s | Bajwa Computers",
        default_description:
          "Bajwa Computers in Batala offers Advance Basic, DCA/ADCA, MS Word, Internet, Adobe Photoshop, Hindi/English/Punjabi Typing, Programming (HTML, CSS, JS, Python), AI courses, photostat, lamination, spiral binding & all cyber cafe govt. services.",
      },
      updated_at: now,
    },
    hero_sliders: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        title: "Bajwa Computers — Center & Cyber Cafe",
        subtitle:
          "Advance Basic, DCA/ADCA, Photoshop, Typing (Hindi, English, Punjabi), Programming & AI courses — plus printing, binding, lamination, Passport, Aadhaar, PAN & all govt. online forms in Batala.",
        badge_text: "ISO 9001-2015 Certified · Batala",
        image_url: "/images/bajwa-storefront-v2.jpg",
        mobile_image_url: null,
        primary_cta_label: "Explore Courses",
        primary_cta_href: "/courses",
        secondary_cta_label: "All Services",
        secondary_cta_href: "/services",
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    highlights: [
      {
        id: crypto.randomUUID(),
        section_type: "why_choose_us",
        title: "ISO 9001-2015 Certified",
        subtitle: "Quality",
        description:
          "Structured computer courses and recognized certification across foundation, diploma, typing, coding, and AI tracks.",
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
        title: "Smart Lab+ Practice",
        subtitle: "Hands-On",
        description:
          "Dedicated computer practice time with patient, step-by-step guidance for beginners and advanced learners.",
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
        title: "Complete Cyber Cafe",
        subtitle: "One Desk",
        description:
          "Passport, Aadhaar, Voter, PAN, PF, Pension, Ayushman, Licence & all government exam forms filed accurately.",
        icon_name: "Globe",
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
          "Deliver practical, affordable computer education and dependable digital services for every student and family in Batala.",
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
          "Every learner deserves individual attention and hands-on practice so skills translate directly into real work.",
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
          "To be Batala's trusted hub for modern computer literacy, programming, AI readiness, and citizen e-services.",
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
          "Pair updated course curricula with accurate, privacy-conscious cyber cafe and document support.",
        icon_name: "TrendingUp",
        image_url: null,
        link_url: null,
        meta: {},
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      // Printing & Documentation Services
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Photostat",
        subtitle: "Print & Docs",
        description:
          "Clear, fast black-and-white photocopy for documents, IDs, notes, and college files.",
        icon_name: "Layers",
        image_url: "/images/service-photostat.jpg",
        link_url: null,
        meta: { group: "print_office" },
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Printout (B&W & Colour)",
        subtitle: "Print & Docs",
        description:
          "High-clarity document, resume, assignment, photo, and form printing.",
        icon_name: "Monitor",
        image_url: "/images/service-printout.jpg",
        link_url: null,
        meta: { group: "print_office" },
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Spiral Binding",
        subtitle: "Print & Docs",
        description:
          "Neat spiral binding for study notes, project reports, theses, and office manuals.",
        icon_name: "BookOpen",
        image_url: "/images/service-spiral.jpg",
        link_url: null,
        meta: { group: "print_office" },
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Lamination",
        subtitle: "Print & Docs",
        description:
          "Protective lamination for certificates, ID cards, mark sheets, and important papers.",
        icon_name: "ShieldCheck",
        image_url: "/images/service-lamination.jpg",
        link_url: null,
        meta: { group: "print_office" },
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      // Cyber Cafe & Government / Online Services
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Passport Apply",
        subtitle: "Cyber Cafe",
        description:
          "New passport, renewal, and appointment form assistance with document checklist guidance.",
        icon_name: "Globe",
        image_url: "/images/service-passport.jpg",
        link_url: null,
        meta: { group: "govt_cyber" },
        sort_order: 5,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Aadhaar Card Apply",
        subtitle: "Cyber Cafe",
        description:
          "Online Aadhaar services, address/detail update guidance, and PVC print support.",
        icon_name: "BadgeCheck",
        image_url: "/images/service-aadhaar.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 6,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Voter Card Apply",
        subtitle: "Cyber Cafe",
        description:
          "New voter registration, correction, and EPIC download online assistance.",
        icon_name: "CheckCircle2",
        image_url: "/images/service-voter.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 7,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "PAN Card Apply",
        subtitle: "Cyber Cafe",
        description:
          "New PAN card application, correction, and Aadhaar-PAN linking support.",
        icon_name: "Briefcase",
        image_url: "/images/service-pan.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 8,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "PF Apply",
        subtitle: "Cyber Cafe",
        description:
          "EPF/PF withdrawal, KYC update, UAN activation, and claim submission help.",
        icon_name: "Target",
        image_url: "/images/service-pf.jpg",
        link_url: null,
        meta: { group: "govt_cyber" },
        sort_order: 9,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Pension Apply",
        subtitle: "Cyber Cafe",
        description:
          "Online pension applications, status checking, and life certificate (Jeevan Pramaan) support.",
        icon_name: "Users",
        image_url: "/images/service-pension.jpg",
        link_url: null,
        meta: { group: "govt_cyber" },
        sort_order: 10,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Licence Apply",
        subtitle: "Cyber Cafe",
        description:
          "Learner & driving licence online application, slot booking, and renewal assistance.",
        icon_name: "Compass",
        image_url: "/images/service-licence.jpg",
        link_url: null,
        meta: { group: "govt_cyber" },
        sort_order: 11,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Ayushman Card Apply",
        subtitle: "Cyber Cafe",
        description:
          "Ayushman Bharat health card registration, KYC, and card printout service.",
        icon_name: "ShieldCheck",
        image_url: "/images/service-ayushman.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 12,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "Form Apply & All Govt. Tests",
        subtitle: "Cyber Cafe",
        description:
          "Sarkari forms, competitive exams, recruitment, admit cards & college applications.",
        icon_name: "GraduationCap",
        image_url: "/images/service-forms.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 13,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "All Govt. Exam Results",
        subtitle: "Cyber Cafe",
        description:
          "SSC, UPSC, Railway, State exams & admit card/result checking and printout desk.",
        icon_name: "Award",
        image_url: "/images/service-exam-results.jpg",
        link_url: null,
        meta: { group: "govt_cyber", frame: "contain" },
        sort_order: 14,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        section_type: "project",
        title: "All Online & Citizen Services",
        subtitle: "Cyber Cafe",
        description:
          "Income/caste/residence certificates, ticket booking, bill payments, scanning & PDF conversion.",
        icon_name: "Laptop",
        image_url: null,
        link_url: null,
        meta: { group: "govt_cyber" },
        sort_order: 15,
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
        slug: "advance-basic",
        title: "Advance Basic",
        category: "Foundation",
        short_description:
          "Complete office-ready computer training moving from essentials to advanced Windows, Word, Excel, PowerPoint, and internet skills.",
        full_description:
          "Designed for students, beginners, and office job seekers who want strong command over everyday desktop work—covering system operations, document formatting, spreadsheets, presentations, email, and practical file workflows.",
        duration: "3–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Windows & File Operations",
            topics: [
              "Desktop, folders, shortcuts & settings",
              "USB, printing & scanning workflows",
              "Basic troubleshooting & antivirus care",
            ],
          },
          {
            module: "Module 2",
            title: "MS Word (Advanced)",
            topics: [
              "Styles, tables, mail merge & resumes",
              "Headers, footers & print-ready layouts",
              "PDF conversion & official letters",
            ],
          },
          {
            module: "Module 3",
            title: "MS Excel (Practical)",
            topics: [
              "Formulas, IF/VLOOKUP & charts",
              "Sorting, filtering & billing sheets",
              "Attendance & data reporting",
            ],
          },
          {
            module: "Module 4",
            title: "PowerPoint & Internet",
            topics: [
              "Professional slide decks",
              "Email, cloud storage & online forms",
              "Digital safety essentials",
            ],
          },
        ],
        highlights: [
          "Hands-on Smart Lab+ sessions",
          "Ideal for beginners & office roles",
          "ISO-certified course completion",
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
        slug: "dca-adca",
        title: "DCA / ADCA",
        category: "Diploma",
        short_description:
          "Comprehensive Diploma & Advanced Diploma in Computer Applications covering office automation, internet, accounting, design, and IT basics.",
        full_description:
          "Our flagship diploma track prepares learners for clerical, administrative, business, and computer-operator roles with broad practical coverage across fundamentals, MS Office, internet workflows, graphic design basics, and database/accounting concepts.",
        duration: "6–12 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Computer Fundamentals & OS",
            topics: [
              "Architecture, memory & peripherals",
              "Windows management & utilities",
              "Data backup & security hygiene",
            ],
          },
          {
            module: "Module 2",
            title: "Office Automation Suite",
            topics: [
              "MS Word, Excel & PowerPoint mastery",
              "Forms, reports & mail merge",
              "Spreadsheet automation basics",
            ],
          },
          {
            module: "Module 3",
            title: "Internet, Email & E-Governance",
            topics: [
              "Browsing, cloud docs & online portals",
              "Email etiquette & attachments",
              "Digital documentation basics",
            ],
          },
          {
            module: "Module 4",
            title: "Design & Practical Project (ADCA)",
            topics: [
              "Intro to Photoshop & graphic tasks",
              "Basic database / accounting concepts",
              "Final lab project & exam",
            ],
          },
        ],
        highlights: [
          "Most-requested career diploma",
          "Individual instructor attention",
          "Verifiable certificate & result online",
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
        slug: "ms-word",
        title: "MS Word",
        category: "Office",
        short_description:
          "Focused practical mastery of Microsoft Word for resumes, official letters, tables, mail merge, formatting, and print layouts.",
        full_description:
          "A concise, skill-focused course for students and staff who want fast, clean command over Microsoft Word documents—from school assignments and resumes to multi-page office reports.",
        duration: "1 Month",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Formatting & Page Setup",
            topics: [
              "Fonts, paragraphs, spacing & margins",
              "Bullets, numbering & borders",
              "Headers, footers & page numbers",
            ],
          },
          {
            module: "Module 2",
            title: "Tables, Shapes & Media",
            topics: [
              "Designing structured tables",
              "Inserting photos, charts & watermarks",
              "Columns & brochure layouts",
            ],
          },
          {
            module: "Module 3",
            title: "Mail Merge & Printing",
            topics: [
              "Bulk letters & envelopes",
              "Table of contents & references",
              "Print preview & PDF export",
            ],
          },
        ],
        highlights: [
          "Fast practical syllabus",
          "Real document exercises",
          "Suitable for students & office staff",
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
        slug: "internet",
        title: "Internet",
        category: "Foundation",
        short_description:
          "Essential internet training covering smart browsing, email, Google Workspace, online applications, downloads, and cyber safety.",
        full_description:
          "Build confidence handling daily online tasks—searching accurately, managing Gmail and Google Drive, filling government and exam forms safely, video calls, PDF handling, and avoiding online scams.",
        duration: "1 Month",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Browsing & Search Skills",
            topics: [
              "Web browsers, tabs & bookmarks",
              "Smart search & verifying websites",
              "Safe downloading & PDF tools",
            ],
          },
          {
            module: "Module 2",
            title: "Email & Cloud Tools",
            topics: [
              "Gmail setup, drafts & attachments",
              "Google Drive, Docs & sharing",
              "Online meetings & calendar",
            ],
          },
          {
            module: "Module 3",
            title: "Online Forms & Safety",
            topics: [
              "Filling portals & uploading documents",
              "Strong passwords & OTP awareness",
              "Recognizing phishing & fraud",
            ],
          },
        ],
        highlights: [
          "Everyday real-world practice",
          "Online safety focused",
          "Beginner-friendly pace",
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
        slug: "adobe-photoshop",
        title: "Adobe Photoshop",
        category: "Design",
        short_description:
          "Image editing, photo retouching, background removal, banners, posters, passport-photo layouts, and social media graphics.",
        full_description:
          "Learn professional photo editing and graphic design in Adobe Photoshop—covering layers, selections, masking, color correction, typography, social creatives, and print/web exports.",
        duration: "2–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Workspace, Layers & Selections",
            topics: [
              "Canvas sizes, DPI & color modes",
              "Layers, blend modes & smart objects",
              "Selection tools & cutouts",
            ],
          },
          {
            module: "Module 2",
            title: "Retouching & Masking",
            topics: [
              "Layer masks & non-destructive edits",
              "Color grading & light fixes",
              "Background & object cleanup",
            ],
          },
          {
            module: "Module 3",
            title: "Print & Social Graphics",
            topics: [
              "Posters, flyers, thumbnails & banners",
              "Passport photo sheet workflows",
              "CMYK print & RGB web export",
            ],
          },
        ],
        highlights: [
          "Practical studio & print workflows",
          "Non-destructive editing habits",
          "Portfolio-ready creative exercises",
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
        slug: "typing-courses",
        title: "Typing Courses (Hindi, English, Punjabi)",
        category: "Skill",
        short_description:
          "Touch-typing speed and accuracy training in Hindi, English, and Punjabi for clerical exams, government tests, and office jobs.",
        full_description:
          "Dedicated typing practice building proper finger placement, high words-per-minute speed, and minimal error rates across English, Hindi, and Punjabi (Raavi / standard exam layouts) with timed mock tests.",
        duration: "1–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "English Touch Typing",
            topics: [
              "Home row & correct finger placement",
              "Speed drills & rhythm building",
              "Timed accuracy assessments",
            ],
          },
          {
            module: "Module 2",
            title: "Hindi Typing",
            topics: [
              "Hindi keyboard layout mastery",
              "Matra & conjunct character drills",
              "Exam-style paragraph tests",
            ],
          },
          {
            module: "Module 3",
            title: "Punjabi Typing",
            topics: [
              "Punjabi keyboard layout practice",
              "Official typing speed targets",
              "Mock tests & error review",
            ],
          },
        ],
        highlights: [
          "Covers Hindi, English & Punjabi",
          "Exam-oriented speed drills",
          "Regular timed mock tests",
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
      {
        id: "10000000-0000-4000-8000-000000000007",
        slug: "computer-fundamentals",
        title: "Computer Fundamentals",
        category: "Foundation",
        short_description:
          "Strong core understanding of computer hardware, software, memory, operating systems, input/output devices, and digital basics.",
        full_description:
          "Ideal for school/college learners and first-time computer users seeking clear conceptual grounding in how computers work, software categories, storage, networking basics, and safe system usage.",
        duration: "1–2 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "Hardware & Architecture",
            topics: [
              "CPU, RAM, storage & motherboard",
              "Input & output peripherals",
              "Generations & types of computers",
            ],
          },
          {
            module: "Module 2",
            title: "Software & Operating Systems",
            topics: [
              "System vs application software",
              "File systems & task management",
              "Installing & updating software safely",
            ],
          },
          {
            module: "Module 3",
            title: "Networking & Security Basics",
            topics: [
              "LAN, Wi-Fi & internet essentials",
              "Viruses, malware & backups",
              "Basic digital troubleshooting",
            ],
          },
        ],
        highlights: [
          "Clear conceptual foundation",
          "Great for school & college exams",
          "Simple step-by-step teaching",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 7,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000008",
        slug: "computer-programming",
        title: "Computer Programming (HTML, CSS, JavaScript, Python)",
        category: "Development",
        short_description:
          "Hands-on coding track covering HTML, CSS, JavaScript for responsive websites and Python for logic, automation, and problem solving.",
        full_description:
          "Go from zero coding experience to building real web pages and Python scripts—learning semantic HTML5, modern CSS layout, JavaScript interactivity, and clean Python programming fundamentals.",
        duration: "4–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "HTML5 & Semantic Structure",
            topics: [
              "Elements, attributes & forms",
              "Accessibility & page hierarchy",
              "Multi-page site structure",
            ],
          },
          {
            module: "Module 2",
            title: "Modern CSS & Responsive Design",
            topics: [
              "Flexbox, Grid & spacing",
              "Typography & color systems",
              "Mobile-first layouts",
            ],
          },
          {
            module: "Module 3",
            title: "JavaScript Essentials",
            topics: [
              "Variables, functions & arrays",
              "DOM manipulation & events",
              "Interactive form validation",
            ],
          },
          {
            module: "Module 4",
            title: "Python Programming",
            topics: [
              "Syntax, loops & conditionals",
              "Functions, lists & dictionaries",
              "Mini automation & logic projects",
            ],
          },
        ],
        highlights: [
          "Covers Web + Python together",
          "Build real mini-projects",
          "Individual debugging guidance",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 8,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "10000000-0000-4000-8000-000000000009",
        slug: "ai-courses",
        title: "AI Courses",
        category: "Emerging Tech",
        short_description:
          "Practical Artificial Intelligence training: prompting, productivity workflows, AI tools for study & business, and responsible usage.",
        full_description:
          "Understand how modern AI tools work and use them practically for writing, research, spreadsheets, coding assistance, design ideation, presentations, and everyday business productivity—safely and critically.",
        duration: "1–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            module: "Module 1",
            title: "AI Foundations",
            topics: [
              "What modern AI & LLMs can and cannot do",
              "Fact-checking, privacy & responsible use",
              "Choosing the right AI tool for the task",
            ],
          },
          {
            module: "Module 2",
            title: "Effective Prompting",
            topics: [
              "Structured prompts & context framing",
              "Iterating, summarizing & organizing notes",
              "Research & study assistance workflows",
            ],
          },
          {
            module: "Module 3",
            title: "AI for Office, Coding & Creative Work",
            topics: [
              "Drafting docs, emails & spreadsheets faster",
              "Using AI alongside HTML/CSS/Python",
              "Creative brainstorming & presentations",
            ],
          },
        ],
        highlights: [
          "Practical everyday AI workflows",
          "Safe & responsible usage focus",
          "Updated hands-on exercises",
        ],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 9,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    gallery_items: [
      {
        id: "30000000-0000-4000-8000-000000000001",
        title: "Main Counter & ISO Certificates",
        album: "Center",
        caption: "Bajwa Computers main service counter with ISO 9001-2015 certification display in Batala",
        image_url: "/images/center-main-counter.jpg",
        sort_order: 1,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000002",
        title: "Printing, Photostat & Document Desk",
        album: "Printing",
        caption: "Dedicated Epson & Ricoh printing, photostat, scanning, and document preparation station",
        image_url: "/images/center-print-desk.jpg",
        sort_order: 2,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000003",
        title: "Computer Centre & Govt. Services",
        album: "Cyber Cafe",
        caption: "Computer Centre entrance alongside PF, Passport, PAN, Aadhaar, Pension, Licence & online form desk",
        image_url: "/images/center-cyber-desk.jpg",
        sort_order: 3,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000004",
        title: "Student & Client Support Desk",
        album: "Center",
        caption: "Daily student guidance, digital forms, and quick UPI-enabled counter assistance",
        image_url: "/images/center-customer-desk.jpg",
        sort_order: 4,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000005",
        title: "Mobile Covers & Accessories Wall",
        album: "Accessories",
        caption: "Dedicated display for phone covers, tempered glass, mounts, chargers, and mobile accessories",
        image_url: "/images/center-accessories-wall.jpg",
        sort_order: 5,
        is_active: true,
        created_at: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000006",
        title: "Front Desk & Binding Station",
        album: "Center",
        caption: "Spacious interior at South City Phase - 1, Umarpura, Batala with spiral binding & lamination desk",
        image_url: "/images/campus-1.jpg",
        sort_order: 6,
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
