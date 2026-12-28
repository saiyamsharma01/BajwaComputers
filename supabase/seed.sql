-- ============================================================================
-- Production Baseline Seed for Bajwa Computers (www.bajwacomputers.in)
-- NO invented reviews, NO fake students/employees, NO lorem ipsum, NO dead "#" links.
-- All fields are editable anytime inside /admin.
-- ============================================================================

insert into public.site_settings (
  singleton_key,
  brand_name,
  tagline,
  domain_url,
  phone,
  whatsapp,
  email,
  address,
  working_hours,
  map_embed_url,
  map_link_url,
  socials,
  theme_colors,
  home_content,
  about_content,
  footer_content,
  seo_defaults
) values (
  true,
  'Bajwa Computers',
  'Practical computer education and career-ready training in Batala',
  'https://www.bajwacomputers.in',
  '+91 99151 63980',
  '919915163980',
  'info@bajwacomputers.in',
  'South City Phase - 1, Umarpura, Batala, Punjab 143505, India',
  'Monday – Saturday: 8:00 AM – 7:00 PM',
  'https://maps.google.com/maps?q=South%20City%20Phase%201%20Umarpura%20Batala%20Punjab%20143505&t=&z=15&ie=UTF8&iwloc=&output=embed',
  'https://maps.google.com/?q=South+City+Phase+1+Umarpura+Batala+Punjab+143505',
  '{}'::jsonb,
  '{"primary":"#0f2a47","primary_hover":"#173c63","accent":"#d97706","accent_hover":"#b45309","surface":"#f8fafc","ink":"#0f172a"}'::jsonb,
  '{
    "hero_fallback_heading": "Build practical digital skills for your career",
    "hero_fallback_subtitle": "Structured, instructor-led computer training in Batala across office applications, accounting, digital marketing, web design, graphics, and 3D animation.",
    "about_eyebrow": "About the Institute",
    "about_heading": "Focused on hands-on computer education",
    "about_body": "Bajwa Computers provides structured classroom training and practical lab sessions in Umarpura, Batala. Every program pairs guided instruction with real software practice so learners can apply their skills confidently in offices, businesses, and creative roles.",
    "why_heading": "Why students choose our training",
    "why_subtitle": "Clear curricula, guided lab time, and direct faculty support.",
    "courses_heading": "Training Programs",
    "courses_subtitle": "Explore our core courses and open any program for duration, fee details, syllabus, and enquiry.",
    "projects_heading": "Practical Work & Projects",
    "projects_subtitle": "Project highlights published directly by our instructors.",
    "reviews_heading": "Student Reviews",
    "reviews_subtitle": "Verified feedback submitted by enrolled students.",
    "gallery_heading": "Campus Gallery",
    "gallery_subtitle": "Moments from our classrooms, labs, and workshops.",
    "contact_strip_heading": "Ready to start learning?",
    "contact_strip_body": "Reach out for upcoming batch timings, fee structure, or a quick counselling call."
  }'::jsonb,
  '{
    "hero_title": "About Bajwa Computers",
    "hero_subtitle": "A dedicated computer coaching and vocational training institute in South City Phase - 1, Umarpura, Batala.",
    "story_heading": "Our Story",
    "story_body": "Bajwa Computers serves learners in Batala and nearby areas with accessible, practical computer education. From first-time computer users to students preparing for accounting, marketing, web, and design roles, our batches emphasize steady practice and personal attention.",
    "mission_heading": "Our Mission",
    "mission_body": "To deliver clear, up-to-date software training with practical lab exposure, transparent verification systems for student results and staff credentials, and supportive guidance from enrolment through completion."
  }'::jsonb,
  '{
    "summary": "Practical computer training institute in Batala offering diploma and certificate courses with verifiable student results.",
    "copyright": "Bajwa Computers. All rights reserved."
  }'::jsonb,
  '{
    "title_template": "%s | Bajwa Computers",
    "default_description": "Bajwa Computers in Batala, Punjab offers practical courses in Computer Basics, Digital Marketing, Tally, Web Design, Photoshop, and 3D Animation."
  }'::jsonb
) on conflict (singleton_key) do nothing;

-- Six core requested courses (fees left null until owner enters exact fees in /admin)
insert into public.courses (
  slug, title, category, short_description, full_description, duration,
  fee_amount, fee_currency, fee_note, syllabus, highlights, is_featured, sort_order, is_active
) values
(
  'computer-basics',
  'Computer Basics',
  'Foundation',
  'Essential computer literacy covering Windows, MS Office, internet skills, and everyday productivity.',
  'Designed for beginners, students, and office professionals who want confident command over desktop computing, document formatting, spreadsheets, presentations, email, and safe internet usage.',
  '3 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Computer Fundamentals & Operating System","topics":["Hardware & software basics","Windows desktop, file & folder management","System settings and basic troubleshooting"]},
    {"module":"Module 2","title":"Microsoft Word","topics":["Document formatting and styles","Tables, mail merge, headers & footers","Print layout and PDF export"]},
    {"module":"Module 3","title":"Microsoft Excel","topics":["Formulas, functions & cell referencing","Charts, sorting, filtering & data validation","Basic office reporting sheets"]},
    {"module":"Module 4","title":"PowerPoint & Internet Skills","topics":["Slide design and presentations","Email etiquette, cloud storage & online forms","Digital safety fundamentals"]}
  ]'::jsonb,
  '["Hands-on lab practice every session","Beginner-friendly pace","Certificate upon exam completion"]'::jsonb,
  true, 1, true
),
(
  'digital-marketing',
  'Digital Marketing',
  'Marketing',
  'Practical training in SEO, social media marketing, paid ads, content strategy, and analytics.',
  'Learn how businesses build visibility and generate leads online through search optimization, social media campaigns, local business listings, email outreach, and performance measurement.',
  '3–6 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Digital Marketing Foundations","topics":["Online customer journey","Brand positioning & content planning","Website & landing page essentials"]},
    {"module":"Module 2","title":"Search Engine Optimization (SEO)","topics":["Keyword research & search intent","On-page optimization & technical basics","Local SEO and Google Business Profile"]},
    {"module":"Module 3","title":"Social Media & Content Marketing","topics":["Instagram, Facebook & YouTube strategies","Creative briefs and campaign calendars","Community management basics"]},
    {"module":"Module 4","title":"Paid Advertising & Analytics","topics":["Search & social ad structure","Budgeting, targeting & A/B testing","Measuring traffic, conversions & ROI"]}
  ]'::jsonb,
  '["Campaign-focused practical exercises","Local and business marketing focus","Guided portfolio assignment"]'::jsonb,
  true, 2, true
),
(
  'tally',
  'Tally',
  'Accounting',
  'Computerized accounting covering company creation, vouchers, inventory, GST entries, and reporting.',
  'Built for commerce students, business owners, and aspiring accountants seeking practical experience managing day-to-day ledgers, invoicing, GST compliance workflows, and financial statements in Tally.',
  '3 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Accounting Basics & Setup","topics":["Company creation & configuration","Groups, ledgers & chart of accounts","Opening balances and security controls"]},
    {"module":"Module 2","title":"Vouchers & Day-to-Day Entries","topics":["Payment, receipt, contra & journal vouchers","Sales and purchase invoicing","Bank reconciliation basics"]},
    {"module":"Module 3","title":"Inventory & GST Workflows","topics":["Stock groups, units & godowns","GST setup, tax ledgers & invoice generation","E-way bill & return preparation concepts"]},
    {"module":"Module 4","title":"Financial Reports","topics":["Trial balance & day book","Profit & loss statement and balance sheet","Data backup, export & audit review"]}
  ]'::jsonb,
  '["Practical voucher entry drills","GST billing workflow coverage","Ideal for commerce and office roles"]'::jsonb,
  true, 3, true
),
(
  'web-design',
  'Web Design',
  'Development',
  'Build clean, responsive websites using modern HTML, CSS, JavaScript, and layout best practices.',
  'Master the structure, styling, and interactivity behind modern mobile-responsive websites—from planning layouts and typography to publishing accessible, fast-loading pages.',
  '4–6 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Web Foundations & HTML5","topics":["How the web works","Semantic HTML elements & accessibility","Forms, tables & media embedding"]},
    {"module":"Module 2","title":"Modern CSS & Responsive Layout","topics":["Flexbox, CSS Grid & spacing systems","Typography, color & visual hierarchy","Mobile-first media queries"]},
    {"module":"Module 3","title":"JavaScript Interactivity","topics":["Variables, functions & DOM manipulation","Events, form validation & UI states","Working with JSON and APIs"]},
    {"module":"Module 4","title":"Project & Deployment","topics":["Building a complete multi-page site","Image optimization & basic SEO","Domain, hosting & launch checklist"]}
  ]'::jsonb,
  '["Mobile-first project workflow","Real browser debugging practice","Portfolio-ready final project"]'::jsonb,
  true, 4, true
),
(
  'photoshop',
  'Photoshop',
  'Design',
  'Image editing, photo retouching, social media creatives, banners, and print-ready graphic design.',
  'Develop practical visual design skills in Adobe Photoshop—covering layers, selections, masking, typography, color correction, poster layouts, and exporting crisp graphics for web and print.',
  '2–3 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Workspace, Layers & Selections","topics":["Canvas sizes, resolution & color modes","Layers, blend modes & smart objects","Precision selection tools & paths"]},
    {"module":"Module 2","title":"Masking & Retouching","topics":["Layer masks & non-destructive editing","Color correction & lighting adjustments","Object removal & portrait cleanup"]},
    {"module":"Module 3","title":"Typography & Marketing Graphics","topics":["Social media posts, flyers & banners","Logo mockups & visual alignment","Working with templates and grids"]},
    {"module":"Module 4","title":"Print & Web Export","topics":["CMYK vs RGB color preparation","Bleed, margins & print-ready PDF","Optimized PNG, JPEG & WebP export"]}
  ]'::jsonb,
  '["Non-destructive editing habits","Social & print creative practice","Guided critique sessions"]'::jsonb,
  true, 5, true
),
(
  '3d-animation',
  '3D Animation',
  'Design',
  'Introduction to 3D modeling, texturing, lighting, camera framing, and basic keyframe animation.',
  'Explore the core pipeline of 3D creation—from blocking shapes and clean modeling to applying materials, setting studio lighting, animating objects, and rendering finished scenes.',
  '6 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"3D Workspace & Modeling","topics":["Navigation, viewports & coordinate axes","Primitive & polygon modeling basics","Scene hierarchy & clean geometry"]},
    {"module":"Module 2","title":"Materials & Texturing","topics":["UV unwrapping fundamentals","PBR shaders, roughness & reflections","Applying image textures"]},
    {"module":"Module 3","title":"Lighting & Cameras","topics":["Three-point & environment lighting","Camera focal length & framing","Composition principles"]},
    {"module":"Module 4","title":"Animation & Rendering","topics":["Keyframes, timing & graph editor","Simple camera & object motion","Render settings & final video output"]}
  ]'::jsonb,
  '["Step-by-step 3D pipeline coverage","Practical scene-building assignments","Final rendered showcase project"]'::jsonb,
  true, 6, true
)
on conflict (slug) do nothing;
