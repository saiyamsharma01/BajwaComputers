export type FieldType =
  | "text"
  | "slug"
  | "textarea"
  | "number"
  | "date"
  | "boolean"
  | "select"
  | "relation"
  | "json"
  | "string_list"
  | "syllabus"
  | "marks"
  | "image_list"
  | "kv_map"
  | "tags"
  | "image"
  | "private_image"
  | "password";

export type LookupKey =
  | "product_categories"
  | "blog_categories"
  | "courses"
  | "students";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  defaultValue?: unknown;
  bucket?: "public-media" | "student-photos" | "staff-photos";
  lookup?: LookupKey;
  slugFrom?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  kind?:
    | "index"
    | "text"
    | "image"
    | "private_image"
    | "boolean_toggle"
    | "badge"
    | "currency"
    | "number"
    | "date"
    | "relation";
  bucket?: "student-photos" | "staff-photos";
  lookup?: LookupKey;
  fallbackKey?: string;
  sortable?: boolean;
}

export interface ResourceConfig {
  key: string;
  table: string;
  title: string;
  singular: string;
  description: string;
  group: "Content" | "Institute" | "Shop" | "Students & Staff" | "Blog" | "Inbox";
  icon: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  statusFilterKey?: string;
  statusFilterOptions?: { value: string; label: string }[];
  allowCreate?: boolean;
  allowDelete?: boolean;
  extraCsvImport?: boolean;
}

export const ADMIN_RESOURCES: Record<string, ResourceConfig> = {
  sliders: {
    key: "sliders",
    table: "hero_sliders",
    title: "Hero Sliders",
    singular: "Slider",
    description: "Manage homepage hero banner images, headlines, and action buttons.",
    group: "Content",
    icon: "SlidersHorizontal",
    columns: [
      { key: "image_url", label: "Banner", kind: "image" },
      { key: "title", label: "Title" },
      { key: "badge_text", label: "Badge" },
      { key: "sort_order", label: "Order", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "subtitle", label: "Subtitle", type: "textarea" },
      { name: "badge_text", label: "Badge Text", type: "text", placeholder: "ISO 9001-2015 Certified · Batala" },
      { name: "image_url", label: "Desktop Banner Image", type: "image", required: true, bucket: "public-media" },
      { name: "mobile_image_url", label: "Mobile Banner Image (optional)", type: "image", bucket: "public-media" },
      { name: "primary_cta_label", label: "Primary Button Label", type: "text", placeholder: "Explore Courses" },
      { name: "primary_cta_href", label: "Primary Button Link", type: "text", placeholder: "/courses" },
      { name: "secondary_cta_label", label: "Secondary Button Label", type: "text", placeholder: "All Services" },
      { name: "secondary_cta_href", label: "Secondary Button Link", type: "text", placeholder: "/services" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active (Visible on Home)", type: "boolean", defaultValue: true },
    ],
  },
  highlights: {
    key: "highlights",
    table: "highlights",
    title: "Services & Highlights",
    singular: "Item",
    description: "Manage Cyber Cafe & Printing service cards, Why Choose Us pillars, Stats, and About Pillars.",
    group: "Content",
    icon: "Layers",
    statusFilterKey: "section_type",
    statusFilterOptions: [
      { value: "project", label: "Services / Cards" },
      { value: "why_choose_us", label: "Why Choose Us" },
      { value: "mission_pillar", label: "Mission Pillars" },
      { value: "stat", label: "Stats" },
    ],
    columns: [
      { key: "image_url", label: "Image", kind: "image" },
      { key: "title", label: "Title" },
      { key: "section_type", label: "Section", kind: "badge" },
      { key: "subtitle", label: "Label" },
      { key: "sort_order", label: "Order", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      {
        name: "section_type",
        label: "Section Type",
        type: "select",
        required: true,
        defaultValue: "project",
        options: [
          { value: "project", label: "Service Card (Home & /services)" },
          { value: "why_choose_us", label: "Why Choose Us Pillar" },
          { value: "mission_pillar", label: "Mission Pillar (About)" },
          { value: "stat", label: "Statistic Strip" },
        ],
      },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "subtitle", label: "Category Label", type: "text", placeholder: "Print & Docs or Cyber Cafe" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon_name", label: "Icon Name (Lucide)", type: "text", placeholder: "Monitor, Globe, Award, ShieldCheck" },
      { name: "image_url", label: "Card Image", type: "image", bucket: "public-media" },
      {
        name: "meta",
        label: "Service Display Options",
        type: "kv_map",
        defaultValue: {},
        help: 'For service cards: set group = "print_office" or "govt_cyber", and frame = "cover" or "contain".',
      },
      { name: "link_url", label: "External Link (optional)", type: "text" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active (Visible on Website)", type: "boolean", defaultValue: true },
    ],
  },
  courses: {
    key: "courses",
    table: "courses",
    title: "Courses",
    singular: "Course",
    description: "Add or update computer courses, fees, durations, highlights, and module syllabi.",
    group: "Institute",
    icon: "GraduationCap",
    columns: [
      { key: "thumbnail_url", label: "Cover", kind: "image" },
      { key: "title", label: "Course" },
      { key: "category", label: "Category", kind: "badge" },
      { key: "duration", label: "Duration" },
      { key: "fee_amount", label: "Fee", kind: "currency" },
      { key: "is_featured", label: "Home", kind: "boolean_toggle" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "title", label: "Course Title", type: "text", required: true },
      { name: "slug", label: "URL Slug", type: "slug", required: true, slugFrom: "title", placeholder: "advance-basic" },
      { name: "category", label: "Category", type: "text", required: true, defaultValue: "Foundation" },
      { name: "short_description", label: "Short Description", type: "textarea", required: true },
      { name: "full_description", label: "Full Description", type: "textarea" },
      { name: "duration", label: "Duration", type: "text", placeholder: "3–6 Months" },
      { name: "fee_amount", label: "Fee Amount (optional)", type: "number" },
      { name: "fee_currency", label: "Currency", type: "text", defaultValue: "INR" },
      { name: "fee_note", label: "Fee Note", type: "text", placeholder: "Contact center for current batch fee" },
      { name: "thumbnail_url", label: "Course Thumbnail", type: "image", bucket: "public-media" },
      { name: "highlights", label: "Key Highlights", type: "string_list", defaultValue: [] },
      {
        name: "syllabus",
        label: "Subjects / Syllabus Modules",
        type: "syllabus",
        defaultValue: [],
        help: "Each module title automatically becomes a subject row when entering student Results & generating marksheets.",
      },
      { name: "seo_title", label: "SEO Title", type: "text" },
      { name: "seo_description", label: "SEO Description", type: "textarea" },
      { name: "is_featured", label: "Featured on Homepage", type: "boolean", defaultValue: true },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active (Visible on Website)", type: "boolean", defaultValue: true },
    ],
  },
  faculty: {
    key: "faculty",
    table: "faculty",
    title: "Faculty",
    singular: "Faculty Member",
    description: "Manage instructors displayed on the About page.",
    group: "Institute",
    icon: "Users",
    columns: [
      { key: "photo_url", label: "Photo", kind: "image" },
      { key: "full_name", label: "Name" },
      { key: "designation", label: "Designation" },
      { key: "experience_years", label: "Years", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "full_name", label: "Full Name", type: "text", required: true },
      { name: "designation", label: "Designation", type: "text", required: true },
      { name: "qualifications", label: "Qualifications", type: "text" },
      { name: "experience_years", label: "Years of Experience", type: "number" },
      { name: "bio", label: "Short Bio", type: "textarea" },
      { name: "photo_url", label: "Photo", type: "image", bucket: "public-media" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true },
    ],
  },
  certificates: {
    key: "certificates",
    table: "certificates",
    title: "Certificates",
    singular: "Certificate",
    description: "Manage institute accreditations and recognition certificates.",
    group: "Institute",
    icon: "Award",
    columns: [
      { key: "image_url", label: "Preview", kind: "image" },
      { key: "title", label: "Title" },
      { key: "issuer", label: "Issuer" },
      { key: "certificate_code", label: "Code" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuing Body", type: "text" },
      { name: "certificate_code", label: "Reference / Code", type: "text" },
      { name: "issued_date", label: "Issue Date", type: "date" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image_url", label: "Certificate Image", type: "image", bucket: "public-media" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true },
    ],
  },
  gallery: {
    key: "gallery",
    table: "gallery_items",
    title: "Gallery",
    singular: "Photo",
    description: "Upload campus, lab, classroom, and center photography.",
    group: "Content",
    icon: "Images",
    columns: [
      { key: "image_url", label: "Photo", kind: "image" },
      { key: "title", label: "Title" },
      { key: "album", label: "Album", kind: "badge" },
      { key: "sort_order", label: "Order", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "album", label: "Album", type: "text", defaultValue: "Center" },
      { name: "caption", label: "Caption", type: "textarea" },
      { name: "image_url", label: "Photo", type: "image", required: true, bucket: "public-media" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true },
    ],
  },
  reviews: {
    key: "reviews",
    table: "reviews",
    title: "Reviews",
    singular: "Review",
    description: "Publish only genuine, verified student testimonials.",
    group: "Content",
    icon: "MessageSquareQuote",
    columns: [
      { key: "student_name", label: "Student" },
      { key: "course_label", label: "Course" },
      { key: "rating", label: "Rating", kind: "number" },
      { key: "is_published", label: "Published", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "student_name", label: "Student Name", type: "text", required: true },
      { name: "course_label", label: "Course", type: "text" },
      { name: "rating", label: "Rating (1–5)", type: "number", required: true, defaultValue: 5 },
      { name: "comment", label: "Verified Comment", type: "textarea", required: true },
      { name: "photo_url", label: "Student Photo (optional)", type: "image", bucket: "public-media" },
      { name: "is_verified", label: "Verified Student", type: "boolean", defaultValue: true },
      { name: "is_published", label: "Published on Website", type: "boolean", defaultValue: false },
    ],
  },
  "product-categories": {
    key: "product-categories",
    table: "product_categories",
    title: "Product Categories",
    singular: "Category",
    description: "Organize shop items into categories.",
    group: "Shop",
    icon: "Tags",
    columns: [
      { key: "name", label: "Name" },
      { key: "slug", label: "Slug" },
      { key: "sort_order", label: "Order", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, slugFrom: "name" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true },
    ],
  },
  products: {
    key: "products",
    table: "products",
    title: "Products",
    singular: "Product",
    description: "Manage books, notes, accessories, pricing, photos, and stock.",
    group: "Shop",
    icon: "Package",
    columns: [
      { key: "image_urls", label: "Photo", kind: "image" },
      { key: "name", label: "Product" },
      { key: "price", label: "Price", kind: "currency" },
      { key: "stock_qty", label: "Stock", kind: "number" },
      { key: "is_active", label: "Live", kind: "boolean_toggle" },
    ],
    fields: [
      { name: "name", label: "Product Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, slugFrom: "name" },
      { name: "category_id", label: "Category", type: "relation", lookup: "product_categories" },
      { name: "sku", label: "SKU (optional)", type: "text" },
      { name: "short_description", label: "Short Description", type: "textarea", required: true },
      { name: "description", label: "Full Description", type: "textarea" },
      { name: "price", label: "Price (INR)", type: "number", required: true, defaultValue: 0 },
      { name: "compare_at_price", label: "Compare-at Price (optional)", type: "number" },
      { name: "currency", label: "Currency", type: "text", defaultValue: "INR" },
      { name: "stock_qty", label: "Stock Quantity", type: "number", defaultValue: 10 },
      { name: "image_urls", label: "Product Images", type: "image_list", defaultValue: [], bucket: "public-media" },
      { name: "specs", label: "Specifications", type: "kv_map", defaultValue: {} },
      { name: "seo_title", label: "SEO Title", type: "text" },
      { name: "seo_description", label: "SEO Description", type: "textarea" },
      { name: "is_featured", label: "Featured", type: "boolean", defaultValue: false },
      { name: "is_active", label: "Active (Visible in Shop)", type: "boolean", defaultValue: true },
    ],
  },
  orders: {
    key: "orders",
    table: "orders",
    title: "Order Requests",
    singular: "Order",
    description: "Track and update incoming shop order requests.",
    group: "Shop",
    icon: "ShoppingBag",
    allowCreate: false,
    statusFilterKey: "status",
    statusFilterOptions: [
      { value: "pending", label: "Pending" },
      { value: "confirmed", label: "Confirmed" },
      { value: "shipped", label: "Shipped" },
      { value: "delivered", label: "Delivered" },
      { value: "cancelled", label: "Cancelled" },
    ],
    columns: [
      { key: "order_number", label: "Order #" },
      { key: "customer_name", label: "Customer" },
      { key: "customer_phone", label: "Phone" },
      { key: "total_amount", label: "Total", kind: "currency" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "created_at", label: "Date", kind: "date" },
    ],
    fields: [
      { name: "order_number", label: "Order Number", type: "text", required: true },
      { name: "customer_name", label: "Customer Name", type: "text", required: true },
      { name: "customer_phone", label: "Phone", type: "text", required: true },
      { name: "customer_email", label: "Email", type: "text" },
      { name: "shipping_address", label: "Address", type: "textarea", required: true },
      { name: "total_amount", label: "Total Amount", type: "number", required: true },
      {
        name: "status",
        label: "Order Status",
        type: "select",
        required: true,
        options: [
          { value: "pending", label: "Pending" },
          { value: "confirmed", label: "Confirmed" },
          { value: "shipped", label: "Shipped" },
          { value: "delivered", label: "Delivered" },
          { value: "cancelled", label: "Cancelled" },
        ],
      },
      { name: "notes", label: "Customer Notes", type: "textarea" },
      { name: "admin_notes", label: "Internal Admin Notes", type: "textarea" },
    ],
  },
  students: {
    key: "students",
    table: "students",
    title: "Students",
    singular: "Student",
    description: "Private student registry protected by Row Level Security.",
    group: "Students & Staff",
    icon: "UserCheck",
    statusFilterKey: "status",
    statusFilterOptions: [
      { value: "active", label: "Active" },
      { value: "completed", label: "Completed" },
      { value: "dropped", label: "Dropped" },
    ],
    columns: [
      { key: "__index", label: "#", kind: "index", sortable: true },
      {
        key: "photo_path",
        label: "Student Image",
        kind: "private_image",
        bucket: "student-photos",
        sortable: true,
      },
      { key: "sr_no", label: "Sr No.", sortable: true },
      { key: "full_name", label: "Full Name", sortable: true },
      { key: "roll_number", label: "Roll No.", sortable: true },
      { key: "registration_no", label: "Reg. No.", sortable: true },
      { key: "certification_no", label: "Cert. No.", sortable: true },
      {
        key: "course_id",
        label: "Course",
        kind: "relation",
        lookup: "courses",
        sortable: true,
      },
      { key: "course_duration", label: "Duration", sortable: true },
      { key: "grade", label: "Grade", kind: "badge", sortable: true },
      { key: "date_of_birth", label: "DOB", kind: "date", sortable: true },
    ],
    fields: [
      { name: "full_name", label: "Full Name", type: "text", required: true, placeholder: "Enter full name" },
      { name: "sr_no", label: "Sr No.", type: "text", placeholder: "e.g. 101" },
      { name: "father_name", label: "Father Name", type: "text", placeholder: "Enter father's name" },
      { name: "course_duration", label: "Course Duration", type: "text", placeholder: "e.g. 6 Months (auto-fills from course)" },
      { name: "grade", label: "Grade", type: "text", placeholder: "e.g. A+, A, B" },
      { name: "registration_no", label: "Registration No.", type: "text", placeholder: "e.g. BC-REG-2026-001" },
      { name: "certification_no", label: "Certification No.", type: "text", placeholder: "e.g. BC-CERT-2026-001" },
      {
        name: "aadhaar_last4",
        label: "Adhar Card Last 4 Digits",
        type: "text",
        placeholder: "e.g. 4829",
        help: "Enter only the last 4 digits (for privacy, full Aadhaar number is never stored).",
      },
      { name: "roll_number", label: "Roll No.", type: "text", required: true, placeholder: "e.g. BC-2026-001" },
      { name: "email", label: "Email id", type: "text", placeholder: "student@example.com" },
      {
        name: "gender",
        label: "Gender",
        type: "select",
        defaultValue: "",
        options: [
          { value: "", label: "Select Gender" },
          { value: "Male", label: "Male" },
          { value: "Female", label: "Female" },
          { value: "Other", label: "Other" },
        ],
      },
      { name: "course_id", label: "Course", type: "relation", lookup: "courses" },
      { name: "date_of_birth", label: "DOB", type: "date", required: true },
      { name: "photo_path", label: "Student Image", type: "private_image", bucket: "student-photos" },
    ],
  },
  results: {
    key: "results",
    table: "results",
    title: "Results",
    singular: "Result",
    description: "Publish exam results individually or import in bulk via CSV. Totals calculate automatically.",
    group: "Students & Staff",
    icon: "FileSpreadsheet",
    extraCsvImport: true,
    statusFilterKey: "result_status",
    statusFilterOptions: [
      { value: "pass", label: "Pass" },
      { value: "fail", label: "Fail" },
      { value: "reappear", label: "Reappear" },
      { value: "pending", label: "Pending" },
    ],
    columns: [
      { key: "__index", label: "#", kind: "index", sortable: true },
      {
        key: "student_id",
        label: "Student",
        kind: "relation",
        lookup: "students",
        sortable: true,
      },
      {
        key: "course_id",
        label: "Course",
        kind: "relation",
        lookup: "courses",
        sortable: true,
      },
      { key: "exam_name", label: "Exam", sortable: true },
      { key: "exam_session", label: "Session", sortable: true },
      { key: "percentage", label: "%", kind: "number", sortable: true },
      { key: "grade", label: "Grade", kind: "badge", sortable: true },
      { key: "result_status", label: "Result", kind: "badge", sortable: true },
      { key: "is_published", label: "Live", kind: "boolean_toggle", sortable: true },
    ],
    fields: [
      { name: "student_id", label: "Student", type: "relation", lookup: "students", required: true },
      { name: "course_id", label: "Course", type: "relation", lookup: "courses" },
      { name: "exam_name", label: "Exam Name", type: "text", required: true, placeholder: "Final Assessment" },
      { name: "exam_session", label: "Session", type: "text", placeholder: "2026-Q4" },
      {
        name: "marks",
        label: "Subject Marks",
        type: "marks",
        required: true,
        defaultValue: [{ subject: "Theory", max_marks: 100, obtained_marks: 0 }],
      },
      { name: "grade", label: "Grade", type: "text", placeholder: "A+" },
      {
        name: "result_status",
        label: "Result Status",
        type: "select",
        defaultValue: "pass",
        options: [
          { value: "pass", label: "Pass" },
          { value: "fail", label: "Fail" },
          { value: "reappear", label: "Reappear" },
          { value: "pending", label: "Pending" },
        ],
      },
      { name: "certificate_number", label: "Certificate Number", type: "text" },
      { name: "issue_date", label: "Issue Date", type: "date" },
      { name: "is_published", label: "Published for Public Lookup", type: "boolean", defaultValue: false },
    ],
  },
  employees: {
    key: "employees",
    table: "employees",
    title: "Employees",
    singular: "Employee",
    description: "Private staff records. Public verification shows only name, photo, role, and active status.",
    group: "Students & Staff",
    icon: "BadgeCheck",
    columns: [
      { key: "__index", label: "#", kind: "index", sortable: true },
      {
        key: "photo_path",
        label: "Photo",
        kind: "private_image",
        bucket: "staff-photos",
        sortable: true,
      },
      { key: "employee_id", label: "Emp ID", sortable: true },
      { key: "full_name", label: "Name", sortable: true },
      { key: "role_title", label: "Role", sortable: true },
      { key: "is_active", label: "Active", kind: "boolean_toggle", sortable: true },
    ],
    fields: [
      { name: "employee_id", label: "Employee ID", type: "text", required: true, placeholder: "BC-EMP-001" },
      { name: "full_name", label: "Full Name", type: "text", required: true },
      { name: "role_title", label: "Role / Title", type: "text", required: true },
      { name: "department", label: "Department (private)", type: "text" },
      { name: "email", label: "Email (private)", type: "text" },
      { name: "phone", label: "Phone (private)", type: "text" },
      { name: "joining_date", label: "Joining Date (private)", type: "date" },
      { name: "photo_path", label: "Employee Photo (private bucket)", type: "private_image", bucket: "staff-photos" },
      { name: "is_active", label: "Active Employee", type: "boolean", defaultValue: true },
    ],
  },
  "blog-categories": {
    key: "blog-categories",
    table: "blog_categories",
    title: "Blog Categories",
    singular: "Blog Category",
    description: "Organize blog articles by topic.",
    group: "Blog",
    icon: "FolderOpen",
    columns: [
      { key: "name", label: "Name" },
      { key: "slug", label: "Slug" },
      { key: "sort_order", label: "Order", kind: "number" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, slugFrom: "name" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "sort_order", label: "Sort Order", type: "number", defaultValue: 0 },
    ],
  },
  blog: {
    key: "blog",
    table: "blog_posts",
    title: "Blog Posts",
    singular: "Post",
    description: "Write and publish SEO-friendly articles using Markdown.",
    group: "Blog",
    icon: "Newspaper",
    statusFilterKey: "status",
    statusFilterOptions: [
      { value: "published", label: "Published" },
      { value: "draft", label: "Draft" },
    ],
    columns: [
      { key: "cover_image_url", label: "Cover", kind: "image" },
      { key: "title", label: "Title" },
      { key: "author_name", label: "Author" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "published_at", label: "Published", kind: "date" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, slugFrom: "title" },
      { name: "category_id", label: "Category", type: "relation", lookup: "blog_categories" },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true },
      { name: "content_markdown", label: "Content (Markdown)", type: "textarea", required: true },
      { name: "cover_image_url", label: "Cover Image", type: "image", bucket: "public-media" },
      { name: "author_name", label: "Author Name", type: "text" },
      { name: "tags", label: "Tags (comma-separated)", type: "tags", defaultValue: [] },
      { name: "seo_title", label: "SEO Title", type: "text" },
      { name: "seo_description", label: "SEO Description", type: "textarea" },
      {
        name: "status",
        label: "Status",
        type: "select",
        defaultValue: "draft",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
      { name: "published_at", label: "Published Date", type: "date" },
    ],
  },
  enquiries: {
    key: "enquiries",
    table: "enquiries",
    title: "Enquiries",
    singular: "Enquiry",
    description: "Follow up on contact and course enquiries.",
    group: "Inbox",
    icon: "Inbox",
    allowCreate: false,
    statusFilterKey: "status",
    statusFilterOptions: [
      { value: "new", label: "New" },
      { value: "contacted", label: "Contacted" },
      { value: "resolved", label: "Resolved" },
      { value: "spam", label: "Spam" },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "source_type", label: "Source", kind: "badge" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "created_at", label: "Received", kind: "date" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "phone", label: "Phone", type: "text", required: true },
      { name: "email", label: "Email", type: "text" },
      { name: "subject", label: "Subject", type: "text" },
      { name: "message", label: "Message", type: "textarea", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "new", label: "New" },
          { value: "contacted", label: "Contacted" },
          { value: "resolved", label: "Resolved" },
          { value: "spam", label: "Spam" },
        ],
      },
      { name: "admin_notes", label: "Internal Admin Notes", type: "textarea" },
    ],
  },
};

export const ADMIN_NAV_GROUPS = [
  "Content",
  "Institute",
  "Shop",
  "Students & Staff",
  "Blog",
  "Inbox",
] as const;
