import Link from "next/link";
import { ClipWipeReveal } from "@/components/motion/CinemaMotion";

export function EditorialPageHeader({
  index,
  kicker,
  title,
  italicWord,
  subtitle,
  tone = "paper",
  breadcrumbs,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  italicWord?: string;
  subtitle?: string;
  tone?: "paper" | "ink";
  breadcrumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  const isInk = tone === "ink";

  return (
    <section
      className={
        isInk
          ? "grain-surface bg-brandy text-milk hairline-b-dark"
          : "grain-surface bg-custard text-espresso hairline-b"
      }
    >
      <div className="relative mx-auto max-w-[1440px] px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-10">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 pb-6 ${
            isInk ? "hairline-b-dark" : "hairline-b"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`mono-index text-xs font-medium ${
                isInk ? "text-flamingo" : "text-brandy"
              }`}
            >
              {index}
            </span>
            <span
              className={`text-sm font-medium ${
                isInk ? "text-custard/90" : "text-muted"
              }`}
            >
              {kicker}
            </span>
          </div>

          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className={`flex items-center gap-2 text-sm ${
                isInk ? "text-milk/75" : "text-muted"
              }`}
            >
              {breadcrumbs.map((b, idx) => (
                <span key={idx} className="flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">/</span>}
                  {b.href ? (
                    <Link
                      href={b.href}
                      className={
                        isInk
                          ? "transition-colors hover:text-milk"
                          : "transition-colors hover:text-brandy"
                      }
                    >
                      {b.label}
                    </Link>
                  ) : (
                    <span
                      className={
                        isInk
                          ? "font-medium text-milk"
                          : "font-medium text-brandy"
                      }
                    >
                      {b.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          )}
        </div>

        <ClipWipeReveal className="pt-8 sm:pt-12">
          <h1 className="display-hero max-w-4xl">
            {title}
            {italicWord && (
              <>
                {" "}
                <em
                  className={`italic ${
                    isInk ? "text-custard" : "text-brandy"
                  }`}
                >
                  {italicWord}
                </em>
              </>
            )}
          </h1>
          <div
            aria-hidden="true"
            className="mt-6 h-[2px] w-16 bg-flamingo"
          />
          {subtitle && (
            <p
              className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
                isInk ? "text-milk/90" : "text-muted"
              }`}
            >
              {subtitle}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </ClipWipeReveal>
      </div>
    </section>
  );
}
