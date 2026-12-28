import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
    .map(([key, url]) => ({
      key,
      label: SOCIAL_LABELS[key] || key,
      href: safeHref(url),
    }))
    .filter((entry): entry is { key: string; label: string; href: string } =>
      Boolean(entry.href)
    );

  return (
    <footer className="bg-primary text-slate-200">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8 lg:pt-20">
        {/* Top Monumental Wordmark Band */}
        <div className="flex flex-col justify-between gap-8 pb-14 hairline-b-dark lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="mono-index text-[11px] uppercase text-amber-300">
              Umarpura · Batala · Punjab
            </span>
            <p className="display-section mt-3 text-white">
              Practical computer craft, taught{" "}
              <em className="italic text-accent">personally.</em>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex min-h-[48px] items-center gap-2 bg-white px-6 text-xs font-semibold uppercase tracking-widest text-primary transition-colors hover:bg-paper"
              >
                <span>{settings.phone}</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 bg-accent px-6 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-hover"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Hairline Directory Grid */}
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" className="inline-block">
              <BrandMark settings={settings} light />
            </Link>
            {settings.footer_content?.summary && (
              <p className="max-w-xs text-sm leading-relaxed text-slate-300">
                {settings.footer_content.summary}
              </p>
            )}
            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-4 pt-1">
                {activeSocials.map((social) => (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link mono-index text-[11px] uppercase text-white hover:text-amber-300"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className="mono-index text-[11px] uppercase text-slate-400">
              Directory
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                { href: "/about", label: "About" },
                { href: "/courses", label: "Courses" },
                { href: "/services", label: "Cyber Cafe & Services" },
                { href: "/shop", label: "Shop" },
                { href: "/check-result", label: "Check Result" },
                { href: "/verify-employee", label: "Verify Staff" },
                { href: "/blog", label: "Journal" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="editorial-link text-slate-200 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mono-index text-[11px] uppercase text-slate-400">
              Programs
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {courses.slice(0, 6).map((course, idx) => (
                <li key={course.id}>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="editorial-link text-slate-200 hover:text-white"
                  >
                    <span className="mono-index text-[11px] text-amber-300/80">
                      0{idx + 1}
                    </span>
                    <span>{course.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mono-index text-[11px] uppercase text-slate-400">
              Visit &amp; Desk
            </h2>
            <dl className="mt-5 space-y-4 text-sm text-slate-300">
              {settings.address && (
                <div>
                  <dt className="mono-index text-[10px] uppercase text-slate-400">
                    Address
                  </dt>
                  <dd className="mt-1 leading-relaxed">{settings.address}</dd>
                </div>
              )}
              {settings.working_hours && (
                <div>
                  <dt className="mono-index text-[10px] uppercase text-slate-400">
                    Hours
                  </dt>
                  <dd className="mt-1">{settings.working_hours}</dd>
                </div>
              )}
              {settings.email && (
                <div>
                  <dt className="mono-index text-[10px] uppercase text-slate-400">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${settings.email}`}
                      className="editorial-link text-white"
                    >
                      {settings.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="flex flex-col items-start justify-between gap-4 pt-6 hairline-t-dark text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {year}{" "}
            {settings.footer_content?.copyright || settings.brand_name}
          </p>
          <div className="mono-index flex items-center gap-6 text-[11px] uppercase">
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
            <Link href="/admin" className="hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
