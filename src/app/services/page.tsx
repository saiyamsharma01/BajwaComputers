import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { PublicShell } from "@/components/PublicShell";
import { ServiceCatalogClient } from "@/components/ServiceCatalogClient";
import { getHighlights, getSiteSettings } from "@/lib/db/queries";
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

  const displayServices =
    items.length > 0
      ? items
      : [
          {
            id: "poster-aadhaar",
            section_type: "project" as const,
            title: "Aadhaar Card Apply",
            subtitle: "Cyber Cafe",
            description:
              "Online Aadhaar services, address/detail update guidance, and PVC print support.",
            icon_name: "BadgeCheck",
            image_url: "/images/service-aadhaar.jpg",
            link_url: null,
            meta: { group: "govt_cyber" },
            sort_order: 1,
            is_active: true,
            created_at: "",
            updated_at: "",
          },
          {
            id: "poster-voter",
            section_type: "project" as const,
            title: "Voter Card Apply",
            subtitle: "Cyber Cafe",
            description:
              "New voter registration, correction, and EPIC download online assistance.",
            icon_name: "CheckCircle2",
            image_url: "/images/service-voter.jpg",
            link_url: null,
            meta: { group: "govt_cyber" },
            sort_order: 2,
            is_active: true,
            created_at: "",
            updated_at: "",
          },
          {
            id: "poster-pan",
            section_type: "project" as const,
            title: "PAN Card Apply",
            subtitle: "Cyber Cafe",
            description:
              "New PAN card application, correction, and Aadhaar-PAN linking support.",
            icon_name: "Briefcase",
            image_url: "/images/service-pan.jpg",
            link_url: null,
            meta: { group: "govt_cyber" },
            sort_order: 3,
            is_active: true,
            created_at: "",
            updated_at: "",
          },
        ];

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

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <ServiceCatalogClient
            services={displayServices}
            brandName={settings.brand_name}
            whatsapp={settings.whatsapp}
            initialQuery={q || ""}
          />
        </div>
      </section>

      <section className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <span className="mono-index text-[11px] uppercase text-amber-300">
              Umarpura Desk · {settings.working_hours}
            </span>
            <h2 className="display-section mt-2 text-white">
              Not sure which documents to bring?
            </h2>
            <p className="mt-2 text-sm text-slate-300">{settings.address}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-press inline-flex min-h-[48px] items-center gap-2 bg-accent px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent-hover"
              >
                <span>WhatsApp Desk</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {telHref && (
              <a
                href={telHref}
                className="tap-press inline-flex min-h-[48px] items-center gap-2 bg-white px-6 text-xs font-semibold uppercase tracking-widest text-primary hover:bg-paper"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.phone}</span>
              </a>
            )}
            <Link
              href="/contact"
              className="tap-press inline-flex min-h-[48px] items-center border border-white/25 px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10"
            >
              Directions
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
