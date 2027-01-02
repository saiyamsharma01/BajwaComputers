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
  '{"primary":"#06182a","primary_hover":"#0f355c","accent":"#d97706","accent_hover":"#b45309","surface":"#f4f6f9","ink":"#0b1623"}'::jsonb,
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
  '/images/bajwa-storefront.jpg',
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
  'diploma-in-computer-application',
  'Diploma in Computer Application',
  'Diploma',
  'Practical diploma covering Basic HTML, Java, Microsoft Excel, MS Word, and WordPad with hands-on Smart Lab+ training.',
  'Our Diploma in Computer Application (DCA) equips students and job seekers with essential office automation and introductory programming skills—spanning WordPad, MS Word, Microsoft Excel, Basic HTML, and Java.',
  '6–12 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Basic HTML","topics":["HTML structure, tags & attributes","Links, lists, images & tables","Forms & simple web pages"]},{"module":"Subject 02","title":"Java","topics":["Variables, data types & operators","Conditionals, loops & methods","Introductory object-oriented concepts"]},{"module":"Subject 03","title":"Microsoft Excel","topics":["Workbooks, formulas & functions","Sorting, filtering & charts","Billing sheets & practical reports"]},{"module":"Subject 04","title":"MS Word","topics":["Formatting, tables & page setup","Official letters, resumes & mail merge","Print preview & PDF export"]},{"module":"Subject 05","title":"WordPad","topics":["Document creation & text styling","Inserting dates, lists & images","Saving & basic print workflows"]}]'::jsonb,
  '["Includes 5 core exam subjects","Individual hands-on lab guidance","Online verifiable marksheet & certificate"]'::jsonb,
  true, 1, true
),
(
  'basic-computer',
  'Basic Computer',
  'Foundation',
  'Beginner-friendly computer training covering desktop essentials, files, typing basics, office tools, and daily digital tasks.',
  'Designed for complete beginners, school students, and first-time computer users seeking practical confidence in operating a computer, managing documents, and working safely.',
  '1–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Basic Computer","topics":["Computer fundamentals & hardware basics","Desktop, folders, files & shortcuts","Everyday typing & document practice"]}]'::jsonb,
  '["Ideal for first-time learners","Patient step-by-step teaching","Hands-on daily lab practice"]'::jsonb,
  true, 2, true
),
(
  'diploma-in-digital-marketing',
  'Diploma in Digital Marketing',
  'Diploma',
  'Practical digital marketing training covering search visibility, social media strategy, online content, and campaign workflows.',
  'Learn how modern businesses reach customers online using organic search fundamentals, social media platforms, content planning, and basic campaign tracking.',
  '3–6 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Digital Marketing","topics":["Search engine optimization (SEO) fundamentals","Social media content & page management","Online campaigns & performance basics"]}]'::jsonb,
  '["Practical business-focused curriculum","Social media & SEO fundamentals","ISO-certified diploma completion"]'::jsonb,
  true, 3, true
),
(
  'java',
  'Java',
  'Programming',
  'Focused Java programming course building strong foundations in syntax, logic, object-oriented programming, and practical coding.',
  'Master core Java programming step by step—from setting up your workspace and mastering control flow to classes, inheritance, exception handling, and console projects.',
  '2–4 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Java","topics":["Core syntax, variables & control flow","Classes, objects, inheritance & polymorphism","Arrays, exceptions & mini console programs"]}]'::jsonb,
  '["Strong OOP programming foundation","Practical coding exercises","Individual debugging support"]'::jsonb,
  true, 4, true
),
(
  'punjabi-typing',
  'Punjabi Typing',
  'Typing',
  'Punjabi touch-typing speed and accuracy coaching designed for Punjab government exams, clerical roles, and office work.',
  'Build reliable finger placement, high typing speed, and low error rates in Punjabi with structured daily drills and exam-style timed practice tests.',
  '1–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Punjabi Typing","topics":["Punjabi keyboard layout & key placement","Word, sentence & paragraph drills","Timed speed & accuracy assessments"]}]'::jsonb,
  '["Exam-oriented Punjabi typing practice","Timed accuracy & speed mock tests","Suitable for Punjab govt. & clerical exams"]'::jsonb,
  true, 5, true
),
(
  'hindi-typing',
  'Hindi Typing',
  'Typing',
  'Hindi typing course focused on keyboard mastery, matra accuracy, speed building, and timed government exam preparation.',
  'Gain fast, accurate Hindi typing skills through structured drills covering character keys, matras, conjuncts, and timed paragraph tests.',
  '1–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Hindi Typing","topics":["Hindi keyboard layout & finger positions","Matra, conjunct & speed-building drills","Exam-pattern timed paragraph tests"]}]'::jsonb,
  '["Matra & conjunct accuracy drills","Timed speed tests & error review","Prepared for clerical & govt. tests"]'::jsonb,
  true, 6, true
),
(
  'photoshop',
  'Photoshop',
  'Design',
  'Hands-on Adobe Photoshop training for photo editing, retouching, background removal, banners, posters, and print layouts.',
  'Learn practical image editing and graphic design workflows in Adobe Photoshop—covering layers, selections, masking, color correction, studio photo sheets, and social media graphics.',
  '2–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Adobe Photoshop","topics":["Workspace, layers, selections & masking","Photo retouching & color correction","Posters, banners, passport photos & exports"]}]'::jsonb,
  '["Dedicated Adobe Photoshop track","Studio, print & social media workflows","Non-destructive editing skills"]'::jsonb,
  true, 7, true
),
(
  'computer-programming-and-basic-web-designing',
  'Computer Programming and Basic Web Designing',
  'Programming',
  'Multi-language programming and web design track covering ASP, Basic HTML, C++, Java, and Python.',
  'Build versatile software and web development skills across five core subjects: ASP, Basic HTML, C++, Java, and Python—backed by guided coding sessions in our lab.',
  '6 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"ASP","topics":["Active Server Pages basics","Server-side scripting & forms","Dynamic web page workflows"]},{"module":"Subject 02","title":"Basic HTML","topics":["Document structure, headings & links","Lists, images, tables & forms","Building clean static web pages"]},{"module":"Subject 03","title":"C++","topics":["Data types, operators & control flow","Functions, arrays & pointers basics","Object-oriented programming fundamentals"]},{"module":"Subject 04","title":"Java","topics":["Core syntax & control structures","Classes, objects & OOP principles","Practical coding exercises"]},{"module":"Subject 05","title":"Python","topics":["Variables, loops & functions","Lists, dictionaries & strings","Problem solving & mini scripts"]}]'::jsonb,
  '["5 subjects: ASP, Basic HTML, C++, Java, Python","Covers both web & programming logic","Subject-wise marksheet & certificate"]'::jsonb,
  true, 8, true
),
(
  'advanced-basic-and-internet',
  'Advanced Basic and Internet',
  'Foundation',
  'Complete office and online productivity program covering Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.',
  'Ideal for students and office job seekers wanting complete command over document creation, spreadsheets, presentations, and everyday internet workflows across all five core subjects.',
  '3–6 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Introduction to Internet","topics":["Web browsing, search & downloads","Email, Google Drive & online forms","Digital safety & password hygiene"]},{"module":"Subject 02","title":"Microsoft Excel","topics":["Formulas, functions & data sheets","Charts, sorting & filtering","Practical billing & report sheets"]},{"module":"Subject 03","title":"Microsoft PowerPoint","topics":["Slide layouts, themes & design","Transitions, animations & charts","Presenting & exporting slide decks"]},{"module":"Subject 04","title":"MS Word","topics":["Formatting, tables, mail merge & resumes","Headers, footers & official letters","Print layout & PDF export"]},{"module":"Subject 05","title":"WordPad","topics":["Quick document editing & styling","Lists, alignment & basic inserts","Saving & printing essentials"]}]'::jsonb,
  '["5 subjects including Excel, PowerPoint & Internet","Practical office document workflows","Subject-wise verifiable marksheet"]'::jsonb,
  true, 9, true
),
(
  'basic-computer-and-internet',
  'Basic Computer and Internet',
  'Foundation',
  'Essential computer and internet course covering Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.',
  'Build confident day-to-day computer and online skills across five foundational subjects: Introduction to Internet, Microsoft Excel, Microsoft PowerPoint, MS Word, and WordPad.',
  '2–3 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Introduction to Internet","topics":["Browsers, search & email basics","Online forms, downloads & PDF tools","Safe browsing habits"]},{"module":"Subject 02","title":"Microsoft Excel","topics":["Entering data, basic formulas & formatting","Simple tables, sums & charts","Printing spreadsheets cleanly"]},{"module":"Subject 03","title":"Microsoft PowerPoint","topics":["Creating clean slides & themes","Adding text, images & bullet points","Basic slide transitions"]},{"module":"Subject 04","title":"MS Word","topics":["Typing, formatting & page setup","Tables, resumes & applications","Saving & printing documents"]},{"module":"Subject 05","title":"WordPad","topics":["Basic text editing & formatting","Saving, opening & organizing files","Introductory print workflow"]}]'::jsonb,
  '["5 core subjects for daily & office work","Beginner-friendly lab pacing","Subject-wise marksheet included"]'::jsonb,
  true, 10, true
),
(
  'adcap-1st-year',
  'Advanced Diploma in Computer Applications and Programming (1st Year)',
  'Advanced Diploma',
  'First-year ADCAP curriculum covering Data Structure & Algorithms, Fundamental of Computer, Network Concept, Operating System, Soft Skills & Communication, and Software Engineering.',
  'Year 1 of our comprehensive Advanced Diploma in Computer Applications and Programming lays strong computer science, systems, networking, engineering, and communication foundations across six core subjects.',
  '12 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Data Structure & Algorithms","topics":["Arrays, stacks, queues & linked lists","Trees, graphs & complexity basics","Searching & sorting algorithms"]},{"module":"Subject 02","title":"Fundamental of Computer","topics":["Computer architecture, CPU & memory","Number systems & input/output devices","Hardware, software & generations"]},{"module":"Subject 03","title":"Network Concept","topics":["LAN, WAN, topologies & protocols","OSI/TCP-IP models & IP addressing","Routers, switches & basic network setup"]},{"module":"Subject 04","title":"Operating System","topics":["Process, memory & file management","Scheduling, deadlocks & concurrency","Windows & Linux OS fundamentals"]},{"module":"Subject 05","title":"Soft Skills & Communication","topics":["Professional communication & email writing","Presentation, teamwork & interview skills","Workplace etiquette & confidence"]},{"module":"Subject 06","title":"Software Engineering","topics":["SDLC models & requirement analysis","System design, UML & documentation","Testing, maintenance & quality practices"]}]'::jsonb,
  '["6 official Year-1 exam subjects","Strong CS & systems foundation","Subject-wise marksheet & diploma track"]'::jsonb,
  true, 11, true
),
(
  'adcap-2nd-year',
  'Advanced Diploma in Computer Applications and Programming (2nd Year)',
  'Advanced Diploma',
  'Second-year ADCAP curriculum covering Cyber Security, Database Management, Mobile App Development, Programming Languages, Project, and Web Technologies.',
  'Year 2 of our Advanced Diploma in Computer Applications and Programming advances learners into security, databases, mobile apps, programming languages, modern web technologies, and a capstone project.',
  '12 Months',
  null, 'INR', 'Contact center for current batch fee',
  '[{"module":"Subject 01","title":"Cyber Security","topics":["Threats, malware, phishing & prevention","Authentication, encryption & safe networks","Cyber hygiene & security best practices"]},{"module":"Subject 02","title":"Database Management","topics":["Relational schema, keys & normalization","SQL queries, joins & transactions","Backup, indexing & data integrity"]},{"module":"Subject 03","title":"Mobile App Development","topics":["Mobile UI layouts & navigation","App lifecycles, state & data storage","Testing & packaging fundamentals"]},{"module":"Subject 04","title":"Programming Languages","topics":["Paradigms: procedural & object-oriented","Core concepts across modern languages","Debugging & clean coding practices"]},{"module":"Subject 05","title":"Project","topics":["Problem definition & architecture plan","Implementation, testing & documentation","Final demonstration & viva review"]},{"module":"Subject 06","title":"Web Technologies","topics":["HTML, CSS & JavaScript workflows","Client-server HTTP & REST concepts","Responsive & dynamic web deployment"]}]'::jsonb,
  '["6 official Year-2 exam subjects","Includes capstone practical Project","Subject-wise marksheet & diploma track"]'::jsonb,
  true, 12, true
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
