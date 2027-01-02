import type { Metadata } from "next";
import { ArrowUpRight, Phone } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ClipWipeReveal } from "@/components/motion/CinemaMotion";
import { PublicShell } from "@/components/PublicShell";
import { getSiteSettings } from "@/lib/db/queries";
import { formatTelUrl, formatWhatsAppUrl, safeHref } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Contact Us",
    description: `Contact ${settings.brand_name} for admissions, batch timings, fees, and course guidance.`,
  };
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about admission.`
  );
  const mapEmbed = safeHref(settings.map_embed_url);
  const mapLink = safeHref(settings.map_link_url);
  const activeSocials = Object.entries(settings.socials ?? {})
    .map(([key, url]) => ({
      key,
      label: key === "x" ? "X" : key.charAt(0).toUpperCase() + key.slice(1),
      href: safeHref(url),
    }))
    .filter((entry): entry is { key: string; label: string; href: string } =>
      Boolean(entry.href)
    );

  return (
    <PublicShell>
      <EditorialPageHeader
        index="08"
        kicker="Admissions & Desk"
        title="Visit or"
        italicWord="write."
        subtitle="Give us a call or drop by anytime — we endeavour to answer all enquiries within 24 hours on business days."
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="bg-milk">
        <ClipWipeReveal className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <dl className="divide-y divide-rule hairline-t hairline-b">
                {settings.address && (
                  <div className="py-5">
                    <dt className="mono-index text-[10px] uppercase text-accent">
                      Address
                    </dt>
                    <dd className="mt-1.5 text-base text-ink">
                      {settings.address}
                    </dd>
                    {mapLink && (
                      <a
                        href={mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link mono-index mt-2 text-[11px] uppercase text-primary"
                      >
                        <span>Open Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {settings.phone && (
                  <div className="py-5">
                    <dt className="mono-index text-[10px] uppercase text-accent">
                      Phone
                    </dt>
                    <dd className="mt-1.5 font-display text-2xl text-primary">
                      {telHref ? (
                        <a href={telHref} className="editorial-link">
                          {settings.phone}
                        </a>
                      ) : (
                        settings.phone
                      )}
                    </dd>
                  </div>
                )}

                {settings.email && (
                  <div className="py-5">
                    <dt className="mono-index text-[10px] uppercase text-accent">
                      Email
                    </dt>
                    <dd className="mt-1.5 text-base text-primary">
                      <a
                        href={`mailto:${settings.email}`}
                        className="editorial-link"
                      >
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                )}

                {settings.working_hours && (
                  <div className="py-5">
                    <dt className="mono-index text-[10px] uppercase text-accent">
                      Hours
                    </dt>
                    <dd className="mt-1.5 text-base text-ink">
                      {settings.working_hours}
                    </dd>
                  </div>
                )}

                {activeSocials.length > 0 && (
                  <div className="py-5">
                    <dt className="mono-index text-[10px] uppercase text-accent">
                      Social
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-5">
                      {activeSocials.map((social) => (
                        <a
                          key={social.key}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-link text-sm font-semibold text-primary hover:text-accent"
                        >
                          <span>{social.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap gap-3">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-accent px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent-hover"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-primary-hover"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                )}
              </div>

              {mapEmbed && (
                <div className="overflow-hidden border border-rule bg-paper">
                  <iframe
                    title={`Map location for ${settings.brand_name}`}
                    src={mapEmbed}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-72 w-full border-0"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-latte bg-custard p-6 sm:p-10">
                <EnquiryForm
                  sourceType="contact"
                  heading="Send us a message"
                  submitLabel="Submit Enquiry"
                />
              </div>
            </div>
          </div>
        </ClipWipeReveal>
      </section>
    </PublicShell>
  );
}
