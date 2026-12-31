-- ============================================================================
-- Production Baseline Seed for Bajwa Computers
-- Authentic courses, cyber cafe, printing & govt. e-services directly from owner.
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
  'Computer Center, Cyber Cafe, Printing & Digital Services in Batala',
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
  '{"primary":"#04152d","primary_hover":"#0b3d78","accent":"#1565d8","accent_hover":"#0e4fb0","surface":"#f0f5fc","ink":"#07162a"}'::jsonb,
  '{
    "hero_fallback_heading": "Bajwa Computers — Training, Cyber Cafe & Digital Services",
    "hero_fallback_subtitle": "ISO 9001-2015 certified computer center in Batala offering Advance Basic, DCA/ADCA, MS Word, Internet, Photoshop, Typing (Hindi, English, Punjabi), Computer Programming (HTML, CSS, JS, Python), and AI courses — alongside photostat, printout, spiral binding, lamination & complete govt. online services.",
    "about_eyebrow": "// about bajwa computers",
    "about_heading": "Computer Training, Printing & Cyber Cafe Under One Roof",
    "about_body": "Bajwa Computers serves students, job seekers, and families across Batala from South City Phase - 1, Umarpura. We combine practical computer coaching—from fundamentals and multilingual typing to programming and AI—with everyday printing, binding, lamination, and reliable online government form services.",
    "why_heading": "Why People Trust Bajwa Computers",
    "why_subtitle": "Practical Smart Lab+ coaching, transparent records, and fast digital counter support.",
    "courses_heading": "Computer Courses & Training",
    "courses_subtitle": "Explore our core computer education programs—open any course for duration, syllabus, and batch enquiry.",
    "projects_heading": "Cyber Cafe, Printing & Online Services",
    "projects_subtitle": "Document services and complete government online applications handled accurately at our counter.",
    "reviews_heading": "What Our Students Say",
    "reviews_subtitle": "Real feedback from students who completed training at Bajwa Computers.",
    "gallery_heading": "Inside Bajwa Computers",
    "gallery_subtitle": "A look at our center at South City Phase - 1, Umarpura, Batala.",
    "contact_strip_heading": "Need a Course or Online Form Help?",
    "contact_strip_body": "Call, WhatsApp, or visit our desk in Umarpura, Batala — we are open Monday to Saturday, 8:00 AM to 7:00 PM."
  }'::jsonb,
  '{
    "hero_title": "Your Learning & Digital Services Partner",
    "hero_subtitle": "ISO 9001-2015 certified Computer Center, Cyber Cafe & Document Desk in South City Phase - 1, Umarpura, Batala.",
    "story_heading": "About Bajwa Computers",
    "story_body": "Bajwa Computers is a trusted computer coaching center and cyber cafe in Batala. Whether you are building career-ready skills in DCA/ADCA, Typing, Photoshop, Programming, and AI—or need quick photostat, printout, spiral binding, lamination, Passport, Aadhaar, PAN, PF, Pension, Ayushman Card, Licence, or exam form assistance—we handle it cleanly with personal attention.",
    "mission_heading": "Smart Lab+ & Accurate Service",
    "mission_body": "In the classroom, our faculty focus on hands-on lab practice and individual training so every student gains real confidence. At the service desk, we prioritize accuracy, privacy, and timely document processing."
  }'::jsonb,
  '{
    "summary": "ISO 9001-2015 certified Computer Center, Cyber Cafe, Printing & Online Govt. Services in South City Phase - 1, Umarpura, Batala.",
    "copyright": "Bajwa Computers by DEVNXY PVTLTD. All Rights Reserved."
  }'::jsonb,
  '{
    "title_template": "%s | Bajwa Computers",
    "default_description": "Bajwa Computers in Batala offers Advance Basic, DCA/ADCA, MS Word, Internet, Adobe Photoshop, Hindi/English/Punjabi Typing, Programming (HTML, CSS, JS, Python), AI courses, photostat, lamination, spiral binding & all cyber cafe govt. services."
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

-- Flagship Hero Banner using Bajwa Computers' official storefront photo
insert into public.hero_sliders (
  title, subtitle, badge_text, image_url,
  primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
  sort_order, is_active
) values
(
  'Bajwa Computers — Center & Cyber Cafe',
  'Advance Basic, DCA/ADCA, Photoshop, Typing (Hindi, English, Punjabi), Programming & AI courses — plus printing, binding, lamination, Passport, Aadhaar, PAN & all govt. online forms in Batala.',
  'ISO 9001-2015 Certified · Batala',
  '/images/bajwa-storefront-v2.jpg',
  'Explore Courses',
  '/courses',
  'All Services',
  '/services',
  1,
  true
);

-- Why Choose Us, About Pillars & Real Cyber Cafe / Printing Services
insert into public.highlights (section_type, title, subtitle, description, icon_name, image_url, meta, sort_order, is_active) values
('why_choose_us', 'ISO 9001-2015 Certified', 'Quality', 'Structured computer courses and recognized certification across foundation, diploma, typing, coding, and AI tracks.', 'Award', null, '{}'::jsonb, 1, true),
('why_choose_us', 'Smart Lab+ Practice', 'Hands-On', 'Dedicated computer practice time with patient, step-by-step guidance for beginners and advanced learners.', 'Monitor', null, '{}'::jsonb, 2, true),
('why_choose_us', 'Complete Cyber Cafe', 'One Desk', 'Passport, Aadhaar, Voter, PAN, PF, Pension, Ayushman, Licence & all government exam forms filed accurately.', 'Globe', null, '{}'::jsonb, 3, true),
('why_choose_us', 'Verifiable Records', 'Transparency', 'Online student exam result checking with PDF marksheet download and employee ID verification.', 'ShieldCheck', null, '{}'::jsonb, 4, true),
('mission_pillar', 'Our Mission', '', 'Deliver practical, affordable computer education and dependable digital services for every student and family in Batala.', 'Target', null, '{}'::jsonb, 1, true),
('mission_pillar', 'Our Philosophy', '', 'Every learner deserves individual attention and hands-on practice so skills translate directly into real work.', 'Lightbulb', null, '{}'::jsonb, 2, true),
('mission_pillar', 'Our Vision', '', 'To be Batala’s trusted hub for modern computer literacy, programming, AI readiness, and citizen e-services.', 'Compass', null, '{}'::jsonb, 3, true),
('mission_pillar', 'Our Strategy', '', 'Pair updated course curricula with accurate, privacy-conscious cyber cafe and document support.', 'TrendingUp', null, '{}'::jsonb, 4, true),

-- Print & Document Services (meta.group = 'print_office')
('project', 'Photostat', 'Print & Docs', 'Clear, fast black-and-white photocopy for documents, IDs, notes, and college files.', 'Layers', '/images/service-photostat.jpg', '{"group":"print_office"}'::jsonb, 1, true),
('project', 'Printout (B&W & Colour)', 'Print & Docs', 'High-clarity document, resume, assignment, photo, and form printing.', 'Monitor', '/images/service-printout.jpg', '{"group":"print_office"}'::jsonb, 2, true),
('project', 'Spiral Binding', 'Print & Docs', 'Neat spiral binding for study notes, project reports, theses, and office manuals.', 'BookOpen', '/images/service-spiral.jpg', '{"group":"print_office"}'::jsonb, 3, true),
('project', 'Lamination', 'Print & Docs', 'Protective glossy/matte lamination for certificates, ID cards, mark sheets, and important papers.', 'ShieldCheck', '/images/service-lamination.jpg', '{"group":"print_office"}'::jsonb, 4, true),

-- Cyber Cafe & Government / Online Services (meta.group = 'govt_cyber')
('project', 'Passport Apply', 'Cyber Cafe', 'New passport, renewal, and appointment form assistance with document checklist guidance.', 'Globe', '/images/service-passport.jpg', '{"group":"govt_cyber"}'::jsonb, 5, true),
('project', 'Aadhaar Card Apply', 'Cyber Cafe', 'Online Aadhaar services, address/detail update guidance, and PVC print support.', 'BadgeCheck', '/images/service-aadhaar.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 6, true),
('project', 'Voter Card Apply', 'Cyber Cafe', 'New voter registration, correction, and EPIC download online assistance.', 'CheckCircle2', '/images/service-voter.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 7, true),
('project', 'PAN Card Apply', 'Cyber Cafe', 'New PAN card application, correction, and Aadhaar-PAN linking support.', 'Briefcase', '/images/service-pan.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 8, true),
('project', 'PF Apply', 'Cyber Cafe', 'EPF/PF withdrawal, KYC update, UAN activation, and claim submission help.', 'Target', '/images/service-pf.jpg', '{"group":"govt_cyber"}'::jsonb, 9, true),
('project', 'Pension Apply', 'Cyber Cafe', 'Online pension applications, status checking, and life certificate (Jeevan Pramaan) support.', 'Users', '/images/service-pension.jpg', '{"group":"govt_cyber"}'::jsonb, 10, true),
('project', 'Licence Apply', 'Cyber Cafe', 'Learner & driving licence online application, slot booking, and renewal assistance.', 'Compass', '/images/service-licence.jpg', '{"group":"govt_cyber"}'::jsonb, 11, true),
('project', 'Ayushman Card Apply', 'Cyber Cafe', 'Ayushman Bharat health card registration, KYC, and card printout service.', 'ShieldCheck', '/images/service-ayushman.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 12, true),
('project', 'Form Apply & All Govt. Tests', 'Cyber Cafe', 'Sarkari forms, competitive exams, recruitment, admit cards & college applications.', 'GraduationCap', '/images/service-forms.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 13, true),
('project', 'All Govt. Exam Results', 'Cyber Cafe', 'SSC, UPSC, Railway, State exams & admit card/result checking and printout desk.', 'Award', '/images/service-exam-results.jpg', '{"group":"govt_cyber","frame":"contain"}'::jsonb, 14, true),
('project', 'All Online & Citizen Services', 'Cyber Cafe', 'Income/caste/residence certificates, ticket booking, bill payments, scanning & PDF conversion.', 'Laptop', null, '{"group":"govt_cyber"}'::jsonb, 15, true);

-- Genuine Interior & Campus Gallery Photos from Bajwa Computers
insert into public.gallery_items (title, album, caption, image_url, sort_order, is_active) values
('Main Counter & ISO Certificates', 'Center', 'Bajwa Computers main service counter with ISO 9001-2015 certification display in Batala', '/images/center-main-counter.jpg', 1, true),
('Printing, Photostat & Document Desk', 'Printing', 'Dedicated Epson & Ricoh printing, photostat, scanning, and document preparation station', '/images/center-print-desk.jpg', 2, true),
('Computer Centre & Govt. Services', 'Cyber Cafe', 'Computer Centre entrance alongside PF, Passport, PAN, Aadhaar, Pension, Licence & online form desk', '/images/center-cyber-desk.jpg', 3, true),
('Student & Client Support Desk', 'Center', 'Daily student guidance, digital forms, and quick UPI-enabled counter assistance', '/images/center-customer-desk.jpg', 4, true),
('Mobile Covers & Accessories Wall', 'Accessories', 'Dedicated display for phone covers, tempered glass, mounts, chargers, and mobile accessories', '/images/center-accessories-wall.jpg', 5, true),
('Front Desk & Binding Station', 'Center', 'Spacious interior at South City Phase - 1, Umarpura, Batala with spiral binding & lamination desk', '/images/campus-1.jpg', 6, true);

-- Genuine Student Reviews directly from Bajwa Computers (verified)
insert into public.reviews (student_name, course_label, rating, comment, is_verified, is_published) values
('Rajinder Singh', 'Student', 5, 'This institute is best for learning easily any computer studies. The teachers here explain very briefly and easily. Must visit once before choosing your career.', true, true),
('Maninder Sandhu', 'Student', 5, 'I specially recommend this institute to everyone for doing any course in computer line. The teachers are very supportive with nice nature and positive vibes. Must visit once before choosing your career.', true, true),
('Nav Babal', 'Tally Accounts', 5, 'I suggest to all that if you want to learn tally accounts simply go at Perfect Bajwa Computer Institute. The best part was individual training. Good opportunity for having a great career in accounting field. I am specially thankful to Bajwa Sir.', true, true),
('Vishaljeet Singh Sohi', 'Computer Basics', 5, 'The experience of learning in this institute is really good. I have joined the Computer basics course and am doing well. Trainer knowledge is excellent and with this course I got useful knowledge. Course was practical and informative.', true, true);

-- Authentic Computer Center Courses (fees left null until owner sets exact fees in /admin)
insert into public.courses (
  slug, title, category, short_description, full_description, duration,
  fee_amount, fee_currency, fee_note, syllabus, highlights, is_featured, sort_order, is_active
) values
(
  'advance-basic',
  'Advance Basic',
  'Foundation',
  'Complete office-ready computer training moving from essentials to advanced Windows, Word, Excel, PowerPoint, and internet skills.',
  'Designed for students, beginners, and office job seekers who want strong command over everyday desktop work—covering system operations, document formatting, spreadsheets, presentations, email, and practical file workflows.',
  '3–6 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Windows & File Operations","topics":["Desktop, folders, shortcuts & settings","USB, printing & scanning workflows","Basic troubleshooting & antivirus care"]},
    {"module":"Module 2","title":"MS Word (Advanced)","topics":["Styles, tables, mail merge & resumes","Headers, footers & print-ready layouts","PDF conversion & official letters"]},
    {"module":"Module 3","title":"MS Excel (Practical)","topics":["Formulas, IF/VLOOKUP & charts","Sorting, filtering & billing sheets","Attendance & data reporting"]},
    {"module":"Module 4","title":"PowerPoint & Internet","topics":["Professional slide decks","Email, cloud storage & online forms","Digital safety essentials"]}
  ]'::jsonb,
  '["Hands-on Smart Lab+ sessions","Ideal for beginners & office roles","ISO-certified course completion"]'::jsonb,
  true, 1, true
),
(
  'dca-adca',
  'DCA / ADCA',
  'Diploma',
  'Comprehensive Diploma & Advanced Diploma in Computer Applications covering office automation, internet, accounting, design, and IT basics.',
  'Our flagship diploma track prepares learners for clerical, administrative, business, and computer-operator roles with broad practical coverage across fundamentals, MS Office, internet workflows, graphic design basics, and database/accounting concepts.',
  '6–12 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Computer Fundamentals & OS","topics":["Architecture, memory & peripherals","Windows management & utilities","Data backup & security hygiene"]},
    {"module":"Module 2","title":"Office Automation Suite","topics":["MS Word, Excel & PowerPoint mastery","Forms, reports & mail merge","Spreadsheet automation basics"]},
    {"module":"Module 3","title":"Internet, Email & E-Governance","topics":["Browsing, cloud docs & online portals","Email etiquette & attachments","Digital documentation basics"]},
    {"module":"Module 4","title":"Design & Practical Project (ADCA)","topics":["Intro to Photoshop & graphic tasks","Basic database / accounting concepts","Final lab project & exam"]}
  ]'::jsonb,
  '["Most-requested career diploma","Individual instructor attention","Verifiable certificate & result online"]'::jsonb,
  true, 2, true
),
(
  'ms-word',
  'MS Word',
  'Office',
  'Focused practical mastery of Microsoft Word for resumes, official letters, tables, mail merge, formatting, and print layouts.',
  'A concise, skill-focused course for students and staff who want fast, clean command over Microsoft Word documents—from school assignments and resumes to multi-page office reports.',
  '1 Month',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Formatting & Page Setup","topics":["Fonts, paragraphs, spacing & margins","Bullets, numbering & borders","Headers, footers & page numbers"]},
    {"module":"Module 2","title":"Tables, Shapes & Media","topics":["Designing structured tables","Inserting photos, charts & watermarks","Columns & brochure layouts"]},
    {"module":"Module 3","title":"Mail Merge & Printing","topics":["Bulk letters & envelopes","Table of contents & references","Print preview & PDF export"]}
  ]'::jsonb,
  '["Fast practical syllabus","Real document exercises","Suitable for students & office staff"]'::jsonb,
  true, 3, true
),
(
  'internet',
  'Internet',
  'Foundation',
  'Essential internet training covering smart browsing, email, Google Workspace, online applications, downloads, and cyber safety.',
  'Build confidence handling daily online tasks—searching accurately, managing Gmail and Google Drive, filling government and exam forms safely, video calls, PDF handling, and avoiding online scams.',
  '1 Month',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Browsing & Search Skills","topics":["Web browsers, tabs & bookmarks","Smart search & verifying websites","Safe downloading & PDF tools"]},
    {"module":"Module 2","title":"Email & Cloud Tools","topics":["Gmail setup, drafts & attachments","Google Drive, Docs & sharing","Online meetings & calendar"]},
    {"module":"Module 3","title":"Online Forms & Safety","topics":["Filling portals & uploading documents","Strong passwords & OTP awareness","Recognizing phishing & fraud"]}
  ]'::jsonb,
  '["Everyday real-world practice","Online safety focused","Beginner-friendly pace"]'::jsonb,
  true, 4, true
),
(
  'adobe-photoshop',
  'Adobe Photoshop',
  'Design',
  'Image editing, photo retouching, background removal, banners, posters, passport-photo layouts, and social media graphics.',
  'Learn professional photo editing and graphic design in Adobe Photoshop—covering layers, selections, masking, color correction, typography, social creatives, and print/web exports.',
  '2–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Workspace, Layers & Selections","topics":["Canvas sizes, DPI & color modes","Layers, blend modes & smart objects","Selection tools & cutouts"]},
    {"module":"Module 2","title":"Retouching & Masking","topics":["Layer masks & non-destructive edits","Color grading & light fixes","Background & object cleanup"]},
    {"module":"Module 3","title":"Print & Social Graphics","topics":["Posters, flyers, thumbnails & banners","Passport photo sheet workflows","CMYK print & RGB web export"]}
  ]'::jsonb,
  '["Practical studio & print workflows","Non-destructive editing habits","Portfolio-ready creative exercises"]'::jsonb,
  true, 5, true
),
(
  'typing-courses',
  'Typing Courses (Hindi, English, Punjabi)',
  'Skill',
  'Touch-typing speed and accuracy training in Hindi, English, and Punjabi for clerical exams, government tests, and office jobs.',
  'Dedicated typing practice building proper finger placement, high words-per-minute speed, and minimal error rates across English, Hindi, and Punjabi (Raavi / standard exam layouts) with timed mock tests.',
  '1–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"English Touch Typing","topics":["Home row & correct finger placement","Speed drills & rhythm building","Timed accuracy assessments"]},
    {"module":"Module 2","title":"Hindi Typing","topics":["Hindi keyboard layout mastery","Matra & conjunct character drills","Exam-style paragraph tests"]},
    {"module":"Module 3","title":"Punjabi Typing","topics":["Punjabi keyboard layout practice","Official typing speed targets","Mock tests & error review"]}
  ]'::jsonb,
  '["Covers Hindi, English & Punjabi","Exam-oriented speed drills","Regular timed mock tests"]'::jsonb,
  true, 6, true
),
(
  'computer-fundamentals',
  'Computer Fundamentals',
  'Foundation',
  'Strong core understanding of computer hardware, software, memory, operating systems, input/output devices, and digital basics.',
  'Ideal for school/college learners and first-time computer users seeking clear conceptual grounding in how computers work, software categories, storage, networking basics, and safe system usage.',
  '1–2 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"Hardware & Architecture","topics":["CPU, RAM, storage & motherboard","Input & output peripherals","Generations & types of computers"]},
    {"module":"Module 2","title":"Software & Operating Systems","topics":["System vs application software","File systems & task management","Installing & updating software safely"]},
    {"module":"Module 3","title":"Networking & Security Basics","topics":["LAN, Wi-Fi & internet essentials","Viruses, malware & backups","Basic digital troubleshooting"]}
  ]'::jsonb,
  '["Clear conceptual foundation","Great for school & college exams","Simple step-by-step teaching"]'::jsonb,
  true, 7, true
),
(
  'computer-programming',
  'Computer Programming (HTML, CSS, JavaScript, Python)',
  'Development',
  'Hands-on coding track covering HTML, CSS, JavaScript for responsive websites and Python for logic, automation, and problem solving.',
  'Go from zero coding experience to building real web pages and Python scripts—learning semantic HTML5, modern CSS layout, JavaScript interactivity, and clean Python programming fundamentals.',
  '4–6 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"HTML5 & Semantic Structure","topics":["Elements, attributes & forms","Accessibility & page hierarchy","Multi-page site structure"]},
    {"module":"Module 2","title":"Modern CSS & Responsive Design","topics":["Flexbox, Grid & spacing","Typography & color systems","Mobile-first layouts"]},
    {"module":"Module 3","title":"JavaScript Essentials","topics":["Variables, functions & arrays","DOM manipulation & events","Interactive form validation"]},
    {"module":"Module 4","title":"Python Programming","topics":["Syntax, loops & conditionals","Functions, lists & dictionaries","Mini automation & logic projects"]}
  ]'::jsonb,
  '["Covers Web + Python together","Build real mini-projects","Individual debugging guidance"]'::jsonb,
  true, 8, true
),
(
  'ai-courses',
  'AI Courses',
  'Emerging Tech',
  'Practical Artificial Intelligence training: prompting, productivity workflows, AI tools for study & business, and responsible usage.',
  'Understand how modern AI tools work and use them practically for writing, research, spreadsheets, coding assistance, design ideation, presentations, and everyday business productivity—safely and critically.',
  '1–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[
    {"module":"Module 1","title":"AI Foundations","topics":["What modern AI & LLMs can and cannot do","Fact-checking, privacy & responsible use","Choosing the right AI tool for the task"]},
    {"module":"Module 2","title":"Effective Prompting","topics":["Structured prompts & context framing","Iterating, summarizing & organizing notes","Research & study assistance workflows"]},
    {"module":"Module 3","title":"AI for Office, Coding & Creative Work","topics":["Drafting docs, emails & spreadsheets faster","Using AI alongside HTML/CSS/Python","Creative brainstorming & presentations"]}
  ]'::jsonb,
  '["Practical everyday AI workflows","Safe & responsible usage focus","Updated hands-on exercises"]'::jsonb,
  true, 9, true
)
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  duration = excluded.duration,
  syllabus = excluded.syllabus,
  highlights = excluded.highlights,
  sort_order = excluded.sort_order,
  is_featured = excluded.is_featured,
  is_active = excluded.is_active;
