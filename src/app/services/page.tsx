import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { ClipWipeReveal, MagneticWrap } from "@/components/motion/CinemaMotion";
import { PublicShell } from "@/components/PublicShell";
import { ServiceCatalogClient } from "@/components/ServiceCatalogClient";
import { getHighlights, getSiteSettings } from "@/lib/db/queries";
import { SERVICE_FALLBACK_ITEMS } from "@/lib/db/service-fallback";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Cyber Cafe, Printing & Online Services",
    description: `Photostat, printout, spiral binding, lamination, Passport, Aadhaar, Voter, PAN, PF, Pension, Ayushman Card, Licence & all government online form services at ${settings.brand_name}.`,
  };
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [settings, items] = await Promise.all([
    getSiteSettings(),
    getHighlights("project"),
  ]);

  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I need help with a printing or online form service.`
  );

  const displayServices = items.length > 0 ? items : SERVICE_FALLBACK_ITEMS;

  return (
    <PublicShell>
      <EditorialPageHeader
        index="03"
        kicker="Cyber Cafe & Document Desk"
        title="Printing & Online"
        italicWord="Services"
        subtitle="Search any document or government service below, check what you need, and tap Ask / Apply to message our Umarpura counter directly on WhatsApp."
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      <section className="bg-milk">
        <ClipWipeReveal className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          <ServiceCatalogClient
            services={displayServices}
            brandName={settings.brand_name}
            whatsapp={settings.whatsapp}
            initialQuery={q || ""}
          />
        </ClipWipeReveal>
      </section>

      <section className="grain-surface bg-brandy text-milk">
        <div className="relative mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <span className="text-xs font-semibold text-flamingo">
              Umarpura Desk · {settings.working_hours}
            </span>
            <h2 className="display-section mt-2 text-milk">
              Not sure which documents to bring?
            </h2>
            <p className="mt-2 text-sm text-milk/85">{settings.address}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {waHref && (
              <MagneticWrap>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-press inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-flamingo px-6 text-sm font-semibold text-espresso hover:bg-custard"
                >
                  <span>WhatsApp desk</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </MagneticWrap>
            )}
            {telHref && (
              <MagneticWrap>
                <a
                  href={telHref}
                  className="tap-press inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-milk px-6 text-sm font-semibold text-brandy hover:bg-custard"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {settings.phone}</span>
                </a>
              </MagneticWrap>
            )}
            <Link
              href="/contact"
              className="tap-press inline-flex min-h-[48px] items-center rounded-sm border border-milk/45 px-6 text-sm font-semibold text-milk hover:bg-milk/10"
            >
              Directions
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
