import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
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
  const mapHref = safeHref(settings.map_link_url);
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
    <footer className="grain-surface overflow-hidden bg-burgundy text-milk">
      <div className="relative mx-auto max-w-[1440px] px-4 pt-20 pb-10 sm:px-6 lg:px-10 lg:pt-24">
        {/* Top closing statement */}
        <div className="flex flex-col justify-between gap-8 pb-14 hairline-b-dark lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-milk/80">
              Umarpura · Batala · Punjab
            </p>
            <p className="display-section mt-3 text-milk">
              Where skills are built and{" "}
              <em className="italic text-mocha">technology gets solved.</em>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-milk px-6 text-sm font-semibold text-burgundy transition-colors hover:bg-mocha"
              >
                <span>Call {settings.phone}</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-milk/50 px-6 text-sm font-semibold text-milk transition-colors hover:bg-milk hover:text-burgundy"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Directory Grid */}
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" className="inline-block">
              <BrandMark settings={settings} light />
            </Link>
            {settings.footer_content?.summary && (
              <p className="max-w-xs text-sm leading-relaxed text-milk/85">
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
                    className="editorial-link text-sm font-medium text-milk hover:text-mocha"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-milk/80">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/about", label: "About" },
                { href: "/courses", label: "Courses" },
                { href: "/services", label: "Services" },
                { href: "/shop", label: "Shop" },
                { href: "/check-result", label: "Check result" },
                { href: "/verify-employee", label: "Verify employee" },
                { href: "/blog", label: "Blog" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="editorial-link text-milk/90 hover:text-milk"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-milk/80">Courses</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {courses.slice(0, 6).map((course, idx) => (
                <li key={course.id}>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="editorial-link text-milk/90 hover:text-milk"
                  >
                    <span className="mono-index text-xs text-mocha/80">
                      0{idx + 1}
                    </span>
                    <span>{course.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-milk/80">Visit us</h2>
            <dl className="mt-4 space-y-4 text-sm text-milk/90">
              {settings.address && (
                <div>
                  <dt className="text-xs font-semibold text-milk/70">Address</dt>
                  <dd className="mt-1 leading-relaxed">{settings.address}</dd>
                  {mapHref && (
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-mocha hover:text-milk"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open in Google Maps</span>
                    </a>
                  )}
                </div>
              )}
              {settings.working_hours && (
                <div>
                  <dt className="text-xs font-semibold text-milk/70">Hours</dt>
                  <dd className="mt-1">{settings.working_hours}</dd>
                </div>
              )}
              {settings.email && (
                <div>
                  <dt className="text-xs font-semibold text-milk/70">Email</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${settings.email}`}
                      className="editorial-link text-milk"
                    >
                      {settings.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Giant Editorial Wordmark */}
        <div
          aria-hidden="true"
          className="select-none pt-6 pb-4 hairline-t-dark text-center font-display leading-[0.88] tracking-tight text-milk/15"
          style={{ fontSize: "clamp(2.8rem, 11vw, 9.5rem)" }}
        >
          {settings.brand_name}
        </div>

        {/* Bottom Legal Line */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 hairline-t-dark text-sm text-milk/80">
          <p className="leading-relaxed">
            &copy; {year} {settings.brand_name} by{" "}
            <a
              href="https://devnxy.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-milk underline-offset-4 transition-colors hover:text-mocha hover:underline"
            >
              DEVNXY PVTLTD
            </a>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
