import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PublicShell } from "@/components/PublicShell";
import { getSiteSettings } from "@/lib/db/queries";
import { formatTelUrl, formatWhatsAppUrl, safeHref } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

  return (
    <PublicShell>
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Get in Touch
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Contact {settings.brand_name}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">
              Reach out for admissions, fee details, upcoming batch schedules, or
              product inquiries.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-surface p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-primary">
                Institute Details
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-slate-700">
                {settings.address && (
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Address</p>
                      <p className="mt-0.5 text-slate-600">{settings.address}</p>
                      {mapLink && (
                        <a
                          href={mapLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
                        >
                          Open in Google Maps →
                        </a>
                      )}
                    </div>
                  </li>
                )}
                {settings.phone && (
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Phone</p>
                      {telHref ? (
                        <a href={telHref} className="mt-0.5 block text-primary hover:underline">
                          {settings.phone}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-slate-600">{settings.phone}</p>
                      )}
                    </div>
                  </li>
                )}
                {settings.email && (
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-0.5 block text-primary hover:underline"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </li>
                )}
                {settings.working_hours && (
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">Working Hours</p>
                      <p className="mt-0.5 text-slate-600">{settings.working_hours}</p>
                    </div>
                  </li>
                )}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                )}
              </div>
            </div>

            {mapEmbed && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <EnquiryForm
                sourceType="contact"
                heading="Send us a message"
                submitLabel="Submit Enquiry"
              />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
