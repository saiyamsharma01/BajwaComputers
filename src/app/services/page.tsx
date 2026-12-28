import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { StaggerGroup } from "@/components/motion/MotionPrimitives";
import { PublicShell } from "@/components/PublicShell";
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

export default async function ServicesPage() {
  const [settings, items] = await Promise.all([
    getSiteSettings(),
    getHighlights("project"),
  ]);

  const printDocs = items.filter((h) => h.meta?.group === "print_office");
  const govtCyber = items.filter((h) => h.meta?.group === "govt_cyber");
  const other = items.filter(
    (h) => h.meta?.group !== "print_office" && h.meta?.group !== "govt_cyber"
  );

  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I need help with a printing or online form service.`
  );

  return (
    <PublicShell>
      <EditorialPageHeader
        index="03"
        kicker="Cyber Cafe & Document Desk"
        title="Printing & Online"
        italicWord="Services"
        subtitle="Fast photostat, printout, spiral binding, lamination, and accurate filing for Passport, Aadhaar, Voter Card, PAN, PF, Pension, Ayushman Card, Licence, and all government exam forms."
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      {/* Printing & Documentation */}
      {printDocs.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="mb-10 flex items-center gap-3">
              <span className="mono-index text-xs text-accent">01</span>
              <span className="mono-index text-[11px] uppercase text-muted">
                Printing &amp; Documentation
              </span>
            </div>

            <StaggerGroup className="grid divide-y divide-rule border-t border-b border-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
              {printDocs.map((svc, idx) => (
                <article
                  key={svc.id}
                  data-stagger-item
                  className="py-8 sm:pr-6 lg:border-r lg:border-rule lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <div className="flex items-center justify-between text-accent">
                    <DynamicIcon name={svc.icon_name} className="h-5 w-5" />
                    <span className="mono-index text-[11px] text-muted">
                      0{idx + 1}
                    </span>
                  </div>
                  <h2 className="font-display mt-5 text-2xl text-primary">
                    {svc.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {svc.description}
                  </p>
                </article>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* Cyber Cafe & Govt. Online Services */}
      {govtCyber.length > 0 && (
        <section className="bg-primary text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 pb-8 hairline-b-dark lg:flex-row lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="mono-index text-xs text-amber-300">02</span>
                  <span className="mono-index text-[11px] uppercase text-slate-300">
                    Cyber Cafe &amp; e-Governance
                  </span>
                </div>
                <h2 className="display-section mt-3 text-white">
                  Online Government &amp; Form Services
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-300">
                Bring your required ID proofs and documents to our Umarpura desk
                for careful, error-free online application submission.
              </p>
            </div>

            <StaggerGroup className="grid gap-x-10 divide-y divide-white/12 sm:grid-cols-2">
              {govtCyber.map((svc, idx) => (
                <article
                  key={svc.id}
                  data-stagger-item
                  className="flex items-start gap-4 py-6"
                >
                  <span className="mono-index mt-1 shrink-0 text-xs text-amber-300">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl text-white">
                      {svc.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {svc.description}
                    </p>
                  </div>
                </article>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {other.length > 0 && (
        <section className="bg-white hairline-t">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="divide-y divide-rule hairline-t hairline-b">
              {other.map((svc) => (
                <div key={svc.id} className="py-5">
                  <h3 className="font-display text-2xl text-primary">
                    {svc.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{svc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Direct Desk Action */}
      <section className="bg-paper-deep hairline-t">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="display-section text-primary">
              Ask which documents to bring
            </h2>
            <p className="mt-2 text-sm text-muted">
              {settings.address} · {settings.working_hours}
            </p>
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
                className="tap-press inline-flex min-h-[48px] items-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-primary-hover"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.phone}</span>
              </a>
            )}
            <Link
              href="/contact"
              className="tap-press inline-flex min-h-[48px] items-center border border-primary px-6 text-xs font-semibold uppercase tracking-widest text-primary hover:bg-primary hover:text-white"
            >
              Directions
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
