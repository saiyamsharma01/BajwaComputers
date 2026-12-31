import Link from "next/link";
import { EditorialReveal } from "@/components/motion/MotionPrimitives";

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
          ? "bg-primary text-white hairline-b-dark"
          : "bg-paper text-ink hairline-b"
      }
    >
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 pb-6 ${
            isInk ? "hairline-b-dark" : "hairline-b"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`mono-index text-xs font-medium ${
                isInk ? "text-sky-300" : "text-accent"
              }`}
            >
              {index}
            </span>
            <span
              className={`mono-index text-[11px] uppercase ${
                isInk ? "text-slate-300" : "text-muted"
              }`}
            >
              {kicker}
            </span>
          </div>

          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className={`mono-index flex items-center gap-2 text-[11px] uppercase ${
                isInk ? "text-slate-300" : "text-muted"
              }`}
            >
              {breadcrumbs.map((b, idx) => (
                <span key={idx} className="flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">/</span>}
                  {b.href ? (
                    <Link
                      href={b.href}
                      className={
                        isInk ? "hover:text-white" : "hover:text-primary"
                      }
                    >
                      {b.label}
                    </Link>
                  ) : (
                    <span className={isInk ? "text-white" : "text-primary"}>
                      {b.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          )}
        </div>

        <EditorialReveal className="pt-8 sm:pt-10" y={18}>
          <h1 className="display-hero max-w-4xl">
            {title}
            {italicWord && (
              <>
                {" "}
                <em
                  className={`italic ${isInk ? "text-sky-300" : "text-accent"}`}
                >
                  {italicWord}
                </em>
              </>
            )}
          </h1>
          {subtitle && (
            <p
              className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
                isInk ? "text-slate-200" : "text-muted"
              }`}
            >
              {subtitle}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </EditorialReveal>
      </div>
    </section>
  );
}
