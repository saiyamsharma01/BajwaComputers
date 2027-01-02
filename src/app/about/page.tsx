import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { FramedImage } from "@/components/FramedImage";
import {
  ClipWipeReveal,
  MagneticWrap,
  ParallaxStage,
} from "@/components/motion/CinemaMotion";
import {
  ApertureFrame,
  EditorialReveal,
  StaggerGroup,
} from "@/components/motion/MotionPrimitives";
import { PublicShell } from "@/components/PublicShell";
import {
  getCertificates,
  getFaculty,
  getHighlights,
  getSiteSettings,
} from "@/lib/db/queries";
import { formatDateDisplay } from "@/lib/utils";

export const revalidate = 300;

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
      <EditorialPageHeader
        index="01"
        kicker="About the Institute"
        title="Your Learning"
        italicWord="Partner"
        subtitle={about.hero_subtitle}
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      {/* Story & Smart Lab+ Methodology */}
      <section className="bg-milk">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-6">
              <span className="mono-index text-[11px] uppercase text-accent">
                Story
              </span>
              <h2 className="display-section mt-3 text-primary">
                {about.story_heading || settings.brand_name}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ink/80">
                {about.story_body}
              </p>
            </EditorialReveal>

            <EditorialReveal
              delay={0.08}
              className="border-t border-rule pt-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
            >
              <span className="mono-index text-[11px] uppercase text-accent">
                Methodology
              </span>
              <h2 className="display-section mt-3 text-primary">
                {about.mission_heading || "Smart Lab+"}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ink/80">
                {about.mission_body}
              </p>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* Four Pillars (Mission, Philosophy, Vision, Strategy) */}
      {pillars.length > 0 && (
        <section className="grain-surface bg-brandy text-milk">
          <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-20 lg:px-10">
            <div className="mb-10 flex items-center gap-3">
              <span className="mono-index text-xs text-flamingo">02</span>
              <span className="text-sm font-medium text-custard">
                Foundations
              </span>
            </div>
            <StaggerGroup className="grid divide-y divide-milk/15 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
              {pillars.map((pillar, idx) => (
                <article
                  key={pillar.id}
                  data-stagger-item
                  className="py-8 sm:pr-8 lg:border-r lg:border-milk/15 lg:px-7 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <div className="flex items-center justify-between text-flamingo">
                    <DynamicIcon name={pillar.icon_name} className="h-5 w-5" />
                    <span className="mono-index text-xs text-custard/80">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display mt-6 text-2xl text-milk">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-milk/85">
                    {pillar.description}
                  </p>
                </article>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* Real Center Visual Spread */}
      <section className="grain-surface bg-custard hairline-b">
        <ParallaxStage amount={14} className="relative mx-auto grid max-w-[1440px] gap-6 px-4 py-16 sm:px-6 md:grid-cols-12 md:py-20 lg:px-10">
          <figure className="md:col-span-7">
            <ApertureFrame className="relative aspect-[4/3] overflow-hidden bg-white">
              <FramedImage
                src="/images/center-main-counter.jpg"
                alt={`${settings.brand_name} main counter and ISO certification wall`}
                aspectClass="h-full"
                targetRatio={4 / 3}
                fit="cover"
                sizes="(max-width: 768px) 100vw, 58vw"
              />
            </ApertureFrame>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 pb-3 hairline-b">
              <span className="text-sm font-semibold text-ink">
                Main Counter &amp; ISO Certification Wall
              </span>
              <span className="mono-index shrink-0 text-[10px] uppercase text-muted">
                Center
              </span>
            </figcaption>
          </figure>
          <div className="flex flex-col justify-between gap-6 md:col-span-5">
            <figure>
              <ApertureFrame className="relative aspect-[4/3] overflow-hidden bg-white">
                <FramedImage
                  src="/images/center-cyber-desk.jpg"
                  alt={`${settings.brand_name} computer centre and government services desk`}
                  aspectClass="h-full"
                  targetRatio={4 / 3}
                  fit="cover"
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              </ApertureFrame>
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 pb-3 hairline-b">
                <span className="text-sm font-semibold text-ink">
                  Computer Centre &amp; Govt. Services Desk
                </span>
                <span className="mono-index shrink-0 text-[10px] uppercase text-muted">
                  Cyber Cafe
                </span>
              </figcaption>
            </figure>
            <p className="text-sm leading-relaxed text-muted">
              Visit us at{" "}
              <strong className="font-semibold text-ink">
                {settings.address}
              </strong>{" "}
              during {settings.working_hours}.
            </p>
          </div>
        </ParallaxStage>
      </section>

      {/* Faculty & Certifications */}
      {(faculty.length > 0 || certificates.length > 0) && (
        <section className="bg-milk">
          <div className="mx-auto max-w-[1440px] space-y-20 px-4 py-16 sm:px-6 md:py-24 lg:px-10">
            {faculty.length > 0 && (
              <div>
                <div className="mb-10 flex items-center gap-3">
                  <span className="mono-index text-xs text-accent">03</span>
                  <span className="mono-index text-[11px] uppercase text-muted">
                    Faculty &amp; Instructors
                  </span>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {faculty.map((member) => (
                    <article key={member.id} className="group">
                      <div className="overflow-hidden bg-paper">
                        {member.photo_url ? (
                          <FramedImage
                            src={member.photo_url}
                            alt={member.full_name}
                            aspectClass="aspect-square"
                            targetRatio={1}
                            fit="cover"
                            sizes="(max-width: 640px) 100vw, 33vw"
                            imgClassName="object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="grid aspect-square w-full place-items-center font-display text-5xl text-primary">
                            {member.full_name.slice(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="pt-4 hairline-b pb-4">
                        <h3 className="font-display text-2xl text-primary">
                          {member.full_name}
                        </h3>
                        <p className="mono-index mt-0.5 text-[11px] uppercase text-accent">
                          {member.designation}
                        </p>
                        {(member.qualifications || member.experience_years) && (
                          <p className="mt-2 text-xs text-muted">
                            {[
                              member.qualifications,
                              member.experience_years
                                ? `${member.experience_years}+ yrs experience`
                                : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        {member.bio && (
                          <p className="mt-2.5 text-sm leading-relaxed text-ink/80">
                            {member.bio}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {certificates.length > 0 && (
              <div>
                <div className="mb-10 flex items-center gap-3">
                  <span className="mono-index text-xs text-accent">04</span>
                  <span className="mono-index text-[11px] uppercase text-muted">
                    Certifications &amp; Accreditations
                  </span>
                </div>
                <div className="divide-y divide-rule hairline-t hairline-b">
                  {certificates.map((cert) => (
                    <article
                      key={cert.id}
                      className="grid gap-4 py-6 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="flex items-center gap-3 sm:col-span-5">
                        <Award
                          className="h-5 w-5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-2xl text-primary">
                          {cert.title}
                        </h3>
                      </div>
                      <p className="text-sm text-muted sm:col-span-4">
                        {cert.issuer}
                        {cert.description ? ` — ${cert.description}` : ""}
                      </p>
                      <p className="mono-index text-[11px] uppercase text-muted sm:col-span-3 sm:text-right">
                        {[
                          cert.certificate_code,
                          cert.issued_date
                            ? formatDateDisplay(cert.issued_date)
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Closing CTA */}
      <section className="grain-surface bg-custard hairline-t">
        <ClipWipeReveal className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-10">
          <div>
            <h2 className="display-section text-espresso">
              Explore our training programs
            </h2>
            <p className="mt-2 text-base text-muted">
              Review durations, module syllabi, and batch enquiry options.
            </p>
          </div>
          <MagneticWrap>
            <Link
              href="/courses"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-sm bg-brandy px-7 text-sm font-semibold text-milk transition-colors hover:bg-brandy-deep"
            >
              <span>Browse courses</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </MagneticWrap>
        </ClipWipeReveal>
      </section>
    </PublicShell>
  );
}
