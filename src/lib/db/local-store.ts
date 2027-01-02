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
        primary: "#06182a",
        primary_hover: "#0f355c",
        accent: "#d97706",
        accent_hover: "#b45309",
        surface: "#f4f6f9",
        ink: "#0b1623",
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
        image_url: "/images/bajwa-storefront.jpg",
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
        id: "20000000-0000-4000-8000-000000000001",
        slug: "diploma-in-computer-application",
        title: "Diploma in Computer Application",
        category: "Diploma",
        short_description: "Practical diploma covering Basic HTML, Java, Microsoft Excel, MS Word, and WordPad with hands-on Smart Lab+ training.",
        full_description: "Our Diploma in Computer Application (DCA) equips students and job seekers with essential office automation and introductory programming skills—spanning WordPad, MS Word, Microsoft Excel, Basic HTML, and Java.",
        duration: "6–12 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Basic HTML",
            "topics": [
              "HTML structure, tags & attributes",
              "Links, lists, images & tables",
              "Forms & simple web pages"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Java",
            "topics": [
              "Variables, data types & operators",
              "Conditionals, loops & methods",
              "Introductory object-oriented concepts"
            ]
          },
          {
            "module": "Subject 03",
            "title": "Microsoft Excel",
            "topics": [
              "Workbooks, formulas & functions",
              "Sorting, filtering & charts",
              "Billing sheets & practical reports"
            ]
          },
          {
            "module": "Subject 04",
            "title": "MS Word",
            "topics": [
              "Formatting, tables & page setup",
              "Official letters, resumes & mail merge",
              "Print preview & PDF export"
            ]
          },
          {
            "module": "Subject 05",
            "title": "WordPad",
            "topics": [
              "Document creation & text styling",
              "Inserting dates, lists & images",
              "Saving & basic print workflows"
            ]
          }
        ],
        highlights: ["Includes 5 core exam subjects","Individual hands-on lab guidance","Online verifiable marksheet & certificate"],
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
        id: "20000000-0000-4000-8000-000000000002",
        slug: "basic-computer",
        title: "Basic Computer",
        category: "Foundation",
        short_description: "Beginner-friendly computer training covering desktop essentials, files, typing basics, office tools, and daily digital tasks.",
        full_description: "Designed for complete beginners, school students, and first-time computer users seeking practical confidence in operating a computer, managing documents, and working safely.",
        duration: "1–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Basic Computer",
            "topics": [
              "Computer fundamentals & hardware basics",
              "Desktop, folders, files & shortcuts",
              "Everyday typing & document practice"
            ]
          }
        ],
        highlights: ["Ideal for first-time learners","Patient step-by-step teaching","Hands-on daily lab practice"],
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
        id: "20000000-0000-4000-8000-000000000003",
        slug: "diploma-in-digital-marketing",
        title: "Diploma in Digital Marketing",
        category: "Diploma",
        short_description: "Practical digital marketing training covering search visibility, social media strategy, online content, and campaign workflows.",
        full_description: "Learn how modern businesses reach customers online using organic search fundamentals, social media platforms, content planning, and basic campaign tracking.",
        duration: "3–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Digital Marketing",
            "topics": [
              "Search engine optimization (SEO) fundamentals",
              "Social media content & page management",
              "Online campaigns & performance basics"
            ]
          }
        ],
        highlights: ["Practical business-focused curriculum","Social media & SEO fundamentals","ISO-certified diploma completion"],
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
        id: "20000000-0000-4000-8000-000000000004",
        slug: "java",
        title: "Java",
        category: "Programming",
        short_description: "Focused Java programming course building strong foundations in syntax, logic, object-oriented programming, and practical coding.",
        full_description: "Master core Java programming step by step—from setting up your workspace and mastering control flow to classes, inheritance, exception handling, and console projects.",
        duration: "2–4 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Java",
            "topics": [
              "Core syntax, variables & control flow",
              "Classes, objects, inheritance & polymorphism",
              "Arrays, exceptions & mini console programs"
            ]
          }
        ],
        highlights: ["Strong OOP programming foundation","Practical coding exercises","Individual debugging support"],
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
        id: "20000000-0000-4000-8000-000000000005",
        slug: "punjabi-typing",
        title: "Punjabi Typing",
        category: "Typing",
        short_description: "Punjabi touch-typing speed and accuracy coaching designed for Punjab government exams, clerical roles, and office work.",
        full_description: "Build reliable finger placement, high typing speed, and low error rates in Punjabi with structured daily drills and exam-style timed practice tests.",
        duration: "1–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Punjabi Typing",
            "topics": [
              "Punjabi keyboard layout & key placement",
              "Word, sentence & paragraph drills",
              "Timed speed & accuracy assessments"
            ]
          }
        ],
        highlights: ["Exam-oriented Punjabi typing practice","Timed accuracy & speed mock tests","Suitable for Punjab govt. & clerical exams"],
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
        id: "20000000-0000-4000-8000-000000000006",
        slug: "hindi-typing",
        title: "Hindi Typing",
        category: "Typing",
        short_description: "Hindi typing course focused on keyboard mastery, matra accuracy, speed building, and timed government exam preparation.",
        full_description: "Gain fast, accurate Hindi typing skills through structured drills covering character keys, matras, conjuncts, and timed paragraph tests.",
        duration: "1–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Hindi Typing",
            "topics": [
              "Hindi keyboard layout & finger positions",
              "Matra, conjunct & speed-building drills",
              "Exam-pattern timed paragraph tests"
            ]
          }
        ],
        highlights: ["Matra & conjunct accuracy drills","Timed speed tests & error review","Prepared for clerical & govt. tests"],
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
        id: "20000000-0000-4000-8000-000000000007",
        slug: "photoshop",
        title: "Photoshop",
        category: "Design",
        short_description: "Hands-on Adobe Photoshop training for photo editing, retouching, background removal, banners, posters, and print layouts.",
        full_description: "Learn practical image editing and graphic design workflows in Adobe Photoshop—covering layers, selections, masking, color correction, studio photo sheets, and social media graphics.",
        duration: "2–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Adobe Photoshop",
            "topics": [
              "Workspace, layers, selections & masking",
              "Photo retouching & color correction",
              "Posters, banners, passport photos & exports"
            ]
          }
        ],
        highlights: ["Dedicated Adobe Photoshop track","Studio, print & social media workflows","Non-destructive editing skills"],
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
        id: "20000000-0000-4000-8000-000000000008",
        slug: "computer-programming-and-basic-web-designing",
        title: "Computer Programming and Basic Web Designing",
        category: "Programming",
        short_description: "Multi-language programming and web design track covering ASP, Basic HTML, C++, Java, and Python.",
        full_description: "Build versatile software and web development skills across five core subjects: ASP, Basic HTML, C++, Java, and Python—backed by guided coding sessions in our lab.",
        duration: "6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "ASP",
            "topics": [
              "Active Server Pages basics",
              "Server-side scripting & forms",
              "Dynamic web page workflows"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Basic HTML",
            "topics": [
              "Document structure, headings & links",
              "Lists, images, tables & forms",
              "Building clean static web pages"
            ]
          },
          {
            "module": "Subject 03",
            "title": "C++",
            "topics": [
              "Data types, operators & control flow",
              "Functions, arrays & pointers basics",
              "Object-oriented programming fundamentals"
            ]
          },
          {
            "module": "Subject 04",
            "title": "Java",
            "topics": [
              "Core syntax & control structures",
              "Classes, objects & OOP principles",
              "Practical coding exercises"
            ]
          },
          {
            "module": "Subject 05",
            "title": "Python",
            "topics": [
              "Variables, loops & functions",
              "Lists, dictionaries & strings",
              "Problem solving & mini scripts"
            ]
          }
        ],
        highlights: ["5 subjects: ASP, Basic HTML, C++, Java, Python","Covers both web & programming logic","Subject-wise marksheet & certificate"],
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
        id: "20000000-0000-4000-8000-000000000009",
        slug: "advanced-basic-and-internet",
        title: "Advanced Basic and Internet",
        category: "Foundation",
        short_description: "Complete office and online productivity program covering Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.",
        full_description: "Ideal for students and office job seekers wanting complete command over document creation, spreadsheets, presentations, and everyday internet workflows across all five core subjects.",
        duration: "3–6 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Introduction to Internet",
            "topics": [
              "Web browsing, search & downloads",
              "Email, Google Drive & online forms",
              "Digital safety & password hygiene"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Microsoft Excel",
            "topics": [
              "Formulas, functions & data sheets",
              "Charts, sorting & filtering",
              "Practical billing & report sheets"
            ]
          },
          {
            "module": "Subject 03",
            "title": "Microsoft PowerPoint",
            "topics": [
              "Slide layouts, themes & design",
              "Transitions, animations & charts",
              "Presenting & exporting slide decks"
            ]
          },
          {
            "module": "Subject 04",
            "title": "MS Word",
            "topics": [
              "Formatting, tables, mail merge & resumes",
              "Headers, footers & official letters",
              "Print layout & PDF export"
            ]
          },
          {
            "module": "Subject 05",
            "title": "WordPad",
            "topics": [
              "Quick document editing & styling",
              "Lists, alignment & basic inserts",
              "Saving & printing essentials"
            ]
          }
        ],
        highlights: ["5 subjects including Excel, PowerPoint & Internet","Practical office document workflows","Subject-wise verifiable marksheet"],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 9,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "20000000-0000-4000-8000-000000000010",
        slug: "basic-computer-and-internet",
        title: "Basic Computer and Internet",
        category: "Foundation",
        short_description: "Essential computer and internet course covering Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.",
        full_description: "Build confident day-to-day computer and online skills across five foundational subjects: Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.",
        duration: "2–3 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Introduction to Internet",
            "topics": [
              "Browsers, search & email basics",
              "Online forms, downloads & PDF tools",
              "Safe browsing habits"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Microsoft Excel",
            "topics": [
              "Entering data, basic formulas & formatting",
              "Simple tables, sums & charts",
              "Printing spreadsheets cleanly"
            ]
          },
          {
            "module": "Subject 03",
            "title": "Microsoft PowerPoint",
            "topics": [
              "Creating clean slides & themes",
              "Adding text, images & bullet points",
              "Basic slide transitions"
            ]
          },
          {
            "module": "Subject 04",
            "title": "MS Word",
            "topics": [
              "Typing, formatting & page setup",
              "Tables, resumes & applications",
              "Saving & printing documents"
            ]
          },
          {
            "module": "Subject 05",
            "title": "WordPad",
            "topics": [
              "Basic text editing & formatting",
              "Saving, opening & organizing files",
              "Introductory print workflow"
            ]
          }
        ],
        highlights: ["5 core subjects for daily & office work","Beginner-friendly lab pacing","Subject-wise marksheet included"],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 10,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "20000000-0000-4000-8000-000000000011",
        slug: "adcap-1st-year",
        title: "Advanced Diploma in Computer Applications and Programming (1st Year)",
        category: "Advanced Diploma",
        short_description: "First-year ADCAP curriculum covering Data Structure & Algorithms, Fundamental of Computer, Network Concept, Operating System, Soft Skills & Communication, and Software Engineering.",
        full_description: "Year 1 of our comprehensive Advanced Diploma in Computer Applications and Programming lays strong computer science, systems, networking, engineering, and communication foundations across six core subjects.",
        duration: "12 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Data Structure & Algorithms",
            "topics": [
              "Arrays, stacks, queues & linked lists",
              "Trees, graphs & complexity basics",
              "Searching & sorting algorithms"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Fundamental of Computer",
            "topics": [
              "Computer architecture, CPU & memory",
              "Number systems & input/output devices",
              "Hardware, software & generations"
            ]
          },
          {
            "module": "Subject 03",
            "title": "Network Concept",
            "topics": [
              "LAN, WAN, topologies & protocols",
              "OSI/TCP-IP models & IP addressing",
              "Routers, switches & basic network setup"
            ]
          },
          {
            "module": "Subject 04",
            "title": "Operating System",
            "topics": [
              "Process, memory & file management",
              "Scheduling, deadlocks & concurrency",
              "Windows & Linux OS fundamentals"
            ]
          },
          {
            "module": "Subject 05",
            "title": "Soft Skills & Communication",
            "topics": [
              "Professional communication & email writing",
              "Presentation, teamwork & interview skills",
              "Workplace etiquette & confidence"
            ]
          },
          {
            "module": "Subject 06",
            "title": "Software Engineering",
            "topics": [
              "SDLC models & requirement analysis",
              "System design, UML & documentation",
              "Testing, maintenance & quality practices"
            ]
          }
        ],
        highlights: ["6 official Year-1 exam subjects","Strong CS & systems foundation","Subject-wise marksheet & diploma track"],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 11,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: "20000000-0000-4000-8000-000000000012",
        slug: "adcap-2nd-year",
        title: "Advanced Diploma in Computer Applications and Programming (2nd Year)",
        category: "Advanced Diploma",
        short_description: "Second-year ADCAP curriculum covering Cyber Security, Database Management, Mobile App Development, Programming Languages, Project, and Web Technologies.",
        full_description: "Year 2 of our Advanced Diploma in Computer Applications and Programming advances learners into security, databases, mobile apps, programming languages, modern web technologies, and a capstone project.",
        duration: "12 Months",
        fee_amount: null,
        fee_currency: "INR",
        fee_note: "Contact center for current batch fee",
        syllabus: [
          {
            "module": "Subject 01",
            "title": "Cyber Security",
            "topics": [
              "Threats, malware, phishing & prevention",
              "Authentication, encryption & safe networks",
              "Cyber hygiene & security best practices"
            ]
          },
          {
            "module": "Subject 02",
            "title": "Database Management",
            "topics": [
              "Relational schema, keys & normalization",
              "SQL queries, joins & transactions",
              "Backup, indexing & data integrity"
            ]
          },
          {
            "module": "Subject 03",
            "title": "Mobile App Development",
            "topics": [
              "Mobile UI layouts & navigation",
              "App lifecycles, state & data storage",
              "Testing & packaging fundamentals"
            ]
          },
          {
            "module": "Subject 04",
            "title": "Programming Languages",
            "topics": [
              "Paradigms: procedural & object-oriented",
              "Core concepts across modern languages",
              "Debugging & clean coding practices"
            ]
          },
          {
            "module": "Subject 05",
            "title": "Project",
            "topics": [
              "Problem definition & architecture plan",
              "Implementation, testing & documentation",
              "Final demonstration & viva review"
            ]
          },
          {
            "module": "Subject 06",
            "title": "Web Technologies",
            "topics": [
              "HTML, CSS & JavaScript workflows",
              "Client-server HTTP & REST concepts",
              "Responsive & dynamic web deployment"
            ]
          }
        ],
        highlights: ["6 official Year-2 exam subjects","Includes capstone practical Project","Subject-wise marksheet & diploma track"],
        thumbnail_url: null,
        seo_title: null,
        seo_description: null,
        is_featured: true,
        sort_order: 12,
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
