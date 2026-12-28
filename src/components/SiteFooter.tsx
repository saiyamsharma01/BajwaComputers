import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/SiteHeader";
import { formatTelUrl, formatWhatsAppUrl, safeHref } from "@/lib/utils";
import type { Course, SiteSettings } from "@/types/db";

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  x: "X",
};

export function SiteFooter({
  settings,
  courses,
}: {
  settings: SiteSettings;
  courses: Course[];
}) {
  const year = new Date().getFullYear();
  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about your courses.`
  );
  const activeSocials = Object.entries(settings.socials ?? {})
    .map(([key, url]) => ({ key, label: SOCIAL_LABELS[key] || key, href: safeHref(url) }))
    .filter((entry): entry is { key: string; label: string; href: string } => Boolean(entry.href));

  return (
    <footer className="bg-primary text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-block rounded-md">
              <BrandMark settings={settings} light />
            </Link>
            {settings.footer_content?.summary && (
              <p className="text-sm leading-relaxed text-slate-300">
                {settings.footer_content.summary}
              </p>
            )}
            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {activeSocials.map((social) => (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-accent hover:bg-white/10"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-300 transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/courses" className="text-slate-300 transition-colors hover:text-white">
                  All Courses
                </Link>
              </li>
              <li>
                <Link href="/shop" className="text-slate-300 transition-colors hover:text-white">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/check-result" className="text-slate-300 transition-colors hover:text-white">
                  Check Result
                </Link>
              </li>
              <li>
                <Link href="/verify-employee" className="text-slate-300 transition-colors hover:text-white">
                  Verify Employee
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-slate-300 transition-colors hover:text-white">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-300 transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Programs
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {courses.slice(0, 6).map((course) => (
                <li key={course.id}>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {course.title}
                  </Link>
                </li>
              ))}
              {courses.length === 0 && (
                <li>
                  <Link href="/courses" className="text-slate-300 hover:text-white">
                    View upcoming programs
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{settings.address}</span>
                </li>
              )}
              {telHref && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <a href={telHref} className="hover:text-white">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.working_hours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{settings.working_hours}</span>
                </li>
              )}
            </ul>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                WhatsApp Enquiry
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.footer_content?.copyright || settings.brand_name}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
            <Link href="/admin" className="hover:text-white">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
