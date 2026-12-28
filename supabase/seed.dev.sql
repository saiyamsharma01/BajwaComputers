-- ============================================================================
-- LOCAL DEVELOPMENT / TESTING FIXTURES ONLY
-- DO NOT RUN THIS FILE IN PRODUCTION.
-- Strictly for verifying UI flows (sliders, shop, blog, results, employees).
-- ============================================================================

insert into public.highlights (section_type, title, subtitle, description, icon_name, sort_order, is_active) values
('why_choose_us', 'Structured Lab Sessions', '', 'Dedicated practical computer time alongside guided classroom explanation.', 'Monitor', 1, true),
('why_choose_us', 'Updated Syllabi', '', 'Course modules organized around current office, accounting, web, and design tools.', 'BookOpen', 2, true),
('why_choose_us', 'Small Focused Batches', '', 'Direct instructor guidance so every learner can ask questions and build confidence.', 'Users', 3, true),
('why_choose_us', 'Verifiable Records', '', 'Online student result checking with PDF marksheet download and employee ID verification.', 'ShieldCheck', 4, true),
('mission_pillar', 'Hands-On Practice', '', 'Every concept is reinforced with real software exercises.', 'Laptop', 1, true),
('mission_pillar', 'Career Relevance', '', 'Training mapped to real office, commerce, marketing, and creative tasks.', 'Briefcase', 2, true),
('mission_pillar', 'Transparent Verification', '', 'Secure, privacy-first online result and staff verification portals.', 'BadgeCheck', 3, true);

insert into public.product_categories (slug, name, description, sort_order, is_active) values
('books-notes', 'Books & Notes', 'Printed study material and practical workbooks.', 1, true),
('accessories', 'Computer Accessories', 'Everyday lab and study peripherals.', 2, true)
on conflict (slug) do nothing;

insert into public.blog_categories (slug, name, description, sort_order) values
('career-tips', 'Career Tips', 'Guidance for learners planning their next step.', 1),
('software-guides', 'Software Guides', 'Practical walkthroughs and productivity notes.', 2)
on conflict (slug) do nothing;
