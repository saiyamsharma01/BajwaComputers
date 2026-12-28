-- ============================================================================
-- Production Baseline Seed for Bajwa Computers
-- Content curated directly from Bajwa Computers' official institute details.
-- Theme demo placeholders (Engitech / Seattle / fake blog authors) excluded.
-- All fields remain fully editable anytime inside /admin.
-- ============================================================================

insert into public.site_settings (
  singleton_key,
  brand_name,
  tagline,
  domain_url,
  logo_url,
  logo_dark_url,
  favicon_url,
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
  'Computer Center, Training Institute & Internet Cafe in Batala',
  'https://www.bajwacomputers.in',
  '/images/bajwa-logo.png',
  '/images/bajwa-logo.png',
  '/images/bajwa-logo.png',
  '+91 99151 63980',
  '919915163980',
  'info@bajwacomputers.in',
  'South City Phase - 1, Umarpura, Batala, Punjab 143505',
  'Mon - Sat: 8:00 AM - 7:00 PM',
  'https://maps.google.com/maps?q=South%20City%20Phase%201%20Umarpura%20Batala%20Punjab%20143505&t=&z=15&ie=UTF8&iwloc=&output=embed',
  'https://maps.google.com/?q=South+City+Phase+1+Umarpura+Batala+Punjab+143505',
  '{"facebook":"https://www.facebook.com/bajwacomputers.in/","instagram":"https://www.instagram.com/bajwa_computers/"}'::jsonb,
  '{"primary":"#051c33","primary_hover":"#0d2e4f","accent":"#d97706","accent_hover":"#b45309","surface":"#f8fafc","ink":"#0f172a"}'::jsonb,
  '{
    "hero_fallback_heading": "Welcome To Bajwa Computer Institute In Batala",
    "hero_fallback_subtitle": "We are creative, ambitious and ready for challenges! Practical training across Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation with international certifications.",
    "about_eyebrow": "// about bajwa computers",
    "about_heading": "Welcome To Bajwa Computer Institute In Batala",
    "about_body": "Bajwa Computers is a coaching center that links with all fields such as Engineering, Medical, Commerce, Arts, and Designing. We provide students with strong practical knowledge and certifications for each course they opt. Specializing in Web Design, Digital Marketing, Accounts (Tally), and 3D Animation, we offer quality training at affordable fees so every student can build the career they dream of.",
    "why_heading": "Why Choose Us",
    "why_subtitle": "We develop skills for international certification with renewed technology and Smart Lab+ practical training.",
    "courses_heading": "Our Online & Offline Courses",
    "courses_subtitle": "Explore our core programs and open any course for duration, fee details, syllabus, and enquiry.",
    "projects_heading": "Introduce Our Projects",
    "projects_subtitle": "Selected project categories and practical work areas at Bajwa Computers.",
    "reviews_heading": "What Our Students Say",
    "reviews_subtitle": "Real feedback from students who completed training at Bajwa Computers.",
    "gallery_heading": "Inside Bajwa Computers",
    "gallery_subtitle": "A look at our center at South City Phase - 1, Umarpura, Batala.",
    "contact_strip_heading": "Ready to Get Started?",
    "contact_strip_body": "Give us a call or drop by anytime — we endeavour to answer all enquiries within 24 hours on business days."
  }'::jsonb,
  '{
    "hero_title": "Your Learning Partner",
    "hero_subtitle": "We are creative, ambitious and ready for challenges! South City Phase - 1, Umarpura, Batala, Punjab 143505.",
    "story_heading": "About Bajwa Computers",
    "story_body": "Our programs are designed and directly linked to the needs of corporate and office workflows, ensuring our students receive practical, industry-relevant training and education. We are devoted to excellence in teaching and learning, and our classrooms use interactive e-learning content with rich multimedia features that make concepts easy to understand.",
    "mission_heading": "Smart Lab+ Methodology",
    "mission_body": "Our experienced faculty and Smart Lab+ methodology emphasize practical learning, individual attention, and collaborative sessions—ensuring a supportive, holistic learning environment for every student."
  }'::jsonb,
  '{
    "summary": "Bajwa Computers — Computer Center, Training Institute & Internet Cafe in South City Phase - 1, Umarpura, Batala.",
    "copyright": "Bajwa Computers by Renew Coder PVT LTD. All Rights Reserved."
  }'::jsonb,
  '{
    "title_template": "%s | Bajwa Computers",
    "default_description": "Bajwa Computers in South City Phase - 1, Umarpura, Batala offers practical courses in Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation."
  }'::jsonb
) on conflict (singleton_key) do update set
  brand_name = excluded.brand_name,
  tagline = excluded.tagline,
  logo_url = excluded.logo_url,
  logo_dark_url = excluded.logo_dark_url,
  favicon_url = excluded.favicon_url,
  phone = excluded.phone,
  whatsapp = excluded.whatsapp,
  email = excluded.email,
  address = excluded.address,
  working_hours = excluded.working_hours,
  socials = excluded.socials,
  theme_colors = excluded.theme_colors,
  home_content = excluded.home_content,
  about_content = excluded.about_content,
  footer_content = excluded.footer_content,
  seo_defaults = excluded.seo_defaults;

-- Hero Slider using Bajwa Computers' real center photo
insert into public.hero_sliders (
  title, subtitle, badge_text, image_url,
  primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
  sort_order, is_active
) values
(
  'Welcome To Bajwa Computer Institute In Batala',
  'Practical training in Computer Basics, Digital Marketing, Tally Accounts, Web Design, Photoshop, and 3D Animation at affordable fees.',
  'Smart Lab+ Training',
  '/images/campus-1.jpg',
  'Explore Courses',
  '/courses',
  'Check Result',
  '/check-result',
  1,
  true
),
(
  'Your Learning Partner for Career-Ready Skills',
  'Interactive e-learning classrooms, individual faculty attention, and verifiable online student results & employee ID checks.',
  'Umarpura, Batala',
  '/images/campus-2.jpg',
  'Contact Us',
  '/contact',
  'Verify Employee',
  '/verify-employee',
  2,
  true
);

-- Why Choose Us, About Pillars & Project Highlights
insert into public.highlights (section_type, title, subtitle, description, icon_name, sort_order, is_active) values
('why_choose_us', 'International Certification', 'Experience', 'We develop skills for international certification across office, accounting, web, and creative courses.', 'Award', 1, true),
('why_choose_us', 'Renewed Technology', 'Technology', 'Study by renewed technology inside interactive e-learning multimedia classrooms.', 'Monitor', 2, true),
('why_choose_us', 'Smart Lab+ Practice', 'Individual Training', 'Emphasis on hands-on lab sessions, individual training, and collaborative learning.', 'Laptop', 3, true),
('why_choose_us', 'Verifiable Portals', 'Transparency', 'Online student exam result checking with PDF marksheet download and employee ID verification.', 'ShieldCheck', 4, true),
('mission_pillar', 'Our Mission', '', 'To equip students from Engineering, Medical, Commerce, Arts, and Designing backgrounds with practical computer skills and affordable certification.', 'Target', 1, true),
('mission_pillar', 'Our Philosophy', '', 'Every learner deserves patient, step-by-step instruction paired with real lab practice so concepts become second nature.', 'Lightbulb', 2, true),
('mission_pillar', 'Our Vision', '', 'To be Batala’s trusted learning partner for digital literacy, accounting, marketing, web development, and design careers.', 'Compass', 3, true),
('mission_pillar', 'Our Strategy', '', 'Combine Smart Lab+ practical sessions, updated software curricula, and supportive faculty mentoring from enrolment through placement.', 'TrendingUp', 4, true),
('project', 'eCommerce Website', 'Design • Ideas', 'Full responsive storefront planning, catalog structure, and checkout workflow design.', 'Globe', 1, true),
('project', 'Basics Project', 'Design • Development', 'Practical office documentation, spreadsheet reporting, and presentation portfolios.', 'Laptop', 2, true),
('project', 'Social Media App', 'Design • Technology', 'Content strategy, brand creatives, and digital campaign interfaces.', 'Sparkles', 3, true),
('project', 'App for Virtual Reality', 'Design • Ideas', 'Creative 3D visualization and interactive design concepts.', 'Layers', 4, true),
('project', 'Analysis of Security', 'Ideas • Technology', 'Digital safety fundamentals and responsible internet practices.', 'ShieldCheck', 5, true);

-- Genuine Campus Gallery Photos from Bajwa Computers
insert into public.gallery_items (title, album, caption, image_url, sort_order, is_active) values
('Bajwa Computers Center & Front Desk', 'Center', 'South City Phase - 1, Umarpura, Batala — Computer Center & Internet Cafe', '/images/campus-1.jpg', 1, true),
('Student Service & Accessories Counter', 'Center', 'Student assistance, documentation, printing, and computer accessories at Bajwa Computers', '/images/campus-2.jpg', 2, true);

-- Genuine Student Reviews directly from Bajwa Computers (verified)
insert into public.reviews (student_name, course_label, rating, comment, is_verified, is_published) values
('Rajinder Singh', 'Student', 5, 'This institute is best for learning easily any computer studies. The teachers here explain very briefly and easily. Must visit once before choosing your career.', true, true),
('Maninder Sandhu', 'Student', 5, 'I specially recommend this institute to everyone for doing any course in computer line. The teachers are very supportive with nice nature and positive vibes. Must visit once before choosing your career.', true, true),
('Nav Babal', 'Tally Accounts', 5, 'I suggest to all that if you want to learn tally accounts simply go at Perfect Bajwa Computer Institute. The best part was individual training. Good opportunity for having a great career in accounting field. I am specially thankful to Bajwa Sir.', true, true),
('Vishaljeet Singh Sohi', 'Computer Basics', 5, 'The experience of learning in this institute is really good. I have joined the Computer basics course and am doing well. Trainer knowledge is excellent and with this course I got useful knowledge. Course was practical and informative.', true, true);

-- Six core requested courses (fees left null until owner sets exact fees in /admin)
insert into public.courses (
  slug, title, category, short_description, full_description, duration,
  fee_amount, fee_currency, fee_note, syllabus, highlights, is_featured, sort_order, is_active
) values
(
  'computer-basics',
  'Computer Basics',
  'Foundation',
  'A step-by-step process of learning computer skills and practical computer knowledge covering basics to advanced concepts.',
  'Basic Computer Course: A step-by-step process of learning and teaching computer skills and practical computer knowledge. Covers Windows, MS Office, internet skills, and everyday productivity—ideal for students, beginners, and office roles.',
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
  '["Hands-on Smart Lab+ practice every session","Beginner-friendly individual training","Certificate upon exam completion"]'::jsonb,
  true, 1, true
),
(
  'digital-marketing',
  'Digital Marketing',
  'Marketing',
  'The marketing of products or services using digital technologies all over the Internet—SEO, social media, and campaigns.',
  'Advanced Digital Marketing training in Batala covering SEO, social media marketing, paid advertising, content planning, Google Business Profile, and campaign measurement.',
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
  'Computerized accounting (Tally) with individual training covering ledgers, vouchers, inventory, GST entries, and reports.',
  'Built for commerce students, business owners, and aspiring accountants seeking practical individual training in Tally—day-to-day ledgers, invoicing, GST compliance workflows, and financial statements.',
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
  '["Individual practical training","GST billing workflow coverage","Ideal for commerce and accounting careers"]'::jsonb,
  true, 3, true
),
(
  'web-design',
  'Web Design',
  'Development',
  'Build clean, mobile-responsive websites with HTML, CSS, Bootstrap concepts, JavaScript, and modern layout techniques.',
  'Specialization program in Web Design at Bajwa Computers covering semantic HTML5, responsive CSS/Bootstrap layouts, JavaScript interactivity, and deploying fast, mobile-friendly websites.',
  '4–6 Months',
  null,
  'INR',
  'Contact institute for current batch fee',
  '[
    {"module":"Module 1","title":"Web Foundations & HTML5","topics":["How the web works","Semantic HTML elements & accessibility","Forms, tables & media embedding"]},
    {"module":"Module 2","title":"Modern CSS & Bootstrap Concepts","topics":["Flexbox, CSS Grid & Bootstrap layouts","Typography, color & visual hierarchy","Mobile-first responsive design"]},
    {"module":"Module 3","title":"JavaScript Interactivity","topics":["Variables, functions & DOM manipulation","Events, form validation & UI states","Working with JSON and APIs"]},
    {"module":"Module 4","title":"Project & Deployment","topics":["Building a complete multi-page site","Image optimization & basic SEO","Domain, hosting & launch checklist"]}
  ]'::jsonb,
  '["Basics to advanced responsive concepts","Real browser debugging practice","Portfolio-ready final project"]'::jsonb,
  true, 4, true
),
(
  'photoshop',
  'Photoshop',
  'Design',
  'Photoshop courses dealing with image editing, creation, retouching, social media creatives, and graphic design.',
  'Hands-on Adobe Photoshop training dealing with editing, creation, masking, typography, color correction, marketing graphics, and print/web export.',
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
  'Specialized training in 3D modeling, materials, lighting, camera framing, and keyframe animation.',
  'Core 3D Animation specialization at Bajwa Computers—from blocking shapes and polygon modeling to applying materials, lighting studio scenes, animating objects, and rendering final output.',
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
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  syllabus = excluded.syllabus,
  highlights = excluded.highlights;
