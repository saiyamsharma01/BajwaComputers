import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { PublicShell } from "@/components/PublicShell";
import {
  getCertificates,
  getFaculty,
  getHighlights,
  getSiteSettings,
} from "@/lib/db/queries";
import { formatDateDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "About Us",
    description:
      settings.about_content?.hero_subtitle ||
      `Learn about ${settings.brand_name}, our mission, faculty, and certifications.`,
  };
}

export default async function AboutPage() {
  const [settings, pillars, faculty, certificates] = await Promise.all([
    getSiteSettings(),
    getHighlights("mission_pillar"),
    getFaculty(),
    getCertificates(),
  ]);

  const about = settings.about_content;

  return (
    <PublicShell>
      {/* Page Hero */}
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              About
            </p>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl text-white sm:text-5xl">
              {about.hero_title || `About ${settings.brand_name}`}
            </h1>
            {about.hero_subtitle && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {about.hero_subtitle}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Story & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8">
            <h2 className="font-serif text-3xl text-primary">
              {about.story_heading || "Our Story"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {about.story_body ||
                "Update your institute story anytime from Admin → Site Settings."}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface p-8">
            <h2 className="font-serif text-3xl text-primary">
              {about.mission_heading || "Our Mission"}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {about.mission_body ||
                "Update your institute mission anytime from Admin → Site Settings."}
            </p>
          </div>
        </div>

        {pillars.length > 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {pillars.map((pillar) => (
              <article
                key={pillar.id}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
                  <DynamicIcon name={pillar.icon_name} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Faculty */}
      <section className="border-t border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Team
            </p>
            <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
              Faculty &amp; Instructors
            </h2>
          </div>

          {faculty.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
              Faculty profiles will appear here once added in{" "}
              <strong>Admin → Faculty</strong>.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {faculty.map((member) => (
                <article
                  key={member.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="relative h-56 bg-slate-100">
                    {member.photo_url ? (
                      <Image
                        src={member.photo_url}
                        alt={member.full_name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center bg-primary/5 font-serif text-4xl text-primary">
                        {member.full_name.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-ink">
                      {member.full_name}
                    </h3>
                    <p className="text-sm font-semibold text-accent">
                      {member.designation}
                    </p>
                    {(member.qualifications || member.experience_years) && (
                      <p className="mt-2 text-xs font-medium text-slate-500">
                        {[
                          member.qualifications,
                          member.experience_years
                            ? `${member.experience_years}+ yrs experience`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Certifications & Accreditations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
            Recognition
          </p>
          <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
            Certifications &amp; Accreditations
          </h2>
        </div>

        {certificates.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-sm text-slate-600">
            Institute certifications and accreditation documents will appear here
            once published in <strong>Admin → Certificates</strong>.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert) => (
              <article
                key={cert.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                {cert.image_url ? (
                  <div className="relative h-48 bg-slate-100">
                    <Image
                      src={cert.image_url}
                      alt={cert.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-contain p-3"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="grid h-36 place-items-center bg-surface text-primary">
                    <Award className="h-10 w-10 text-accent" aria-hidden="true" />
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-ink">{cert.title}</h3>
                  {cert.issuer && (
                    <p className="mt-1 text-sm font-medium text-primary">
                      {cert.issuer}
                    </p>
                  )}
                  {(cert.certificate_code || cert.issued_date) && (
                    <p className="mt-2 text-xs text-slate-500">
                      {[
                        cert.certificate_code ? `Ref: ${cert.certificate_code}` : "",
                        cert.issued_date ? formatDateDisplay(cert.issued_date) : "",
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                  {cert.description && (
                    <p className="mt-3 text-sm text-slate-600">
                      {cert.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary px-8 py-8 text-white">
          <div>
            <h2 className="font-serif text-2xl">Explore our training catalog</h2>
            <p className="mt-1 text-sm text-slate-200">
              See durations, syllabi, and batch enquiry options for every course.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <span>Browse Courses</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
