"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Phone, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartContext";
import { ScrollProgressRule } from "@/components/motion/MotionPrimitives";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";
import type { SiteSettings } from "@/types/db";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/check-result", label: "Results" },
  { href: "/verify-employee", label: "Verify" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export function BrandMark({
  settings,
  light = false,
}: {
  settings: SiteSettings;
  light?: boolean;
}) {
  const logoSrc = light
    ? settings.logo_dark_url || settings.logo_url
    : settings.logo_url;
  const initials = settings.brand_name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (logoSrc) {
    return (
      <span className="flex items-center gap-3">
        <Image
          src={logoSrc}
          alt={`${settings.brand_name} emblem`}
          width={42}
          height={42}
          className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5 ring-1 ring-rule"
          priority={!light}
        />
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-xl tracking-tight ${
              light ? "text-white" : "text-primary"
            }`}
          >
            {settings.brand_name}
          </span>
          <span
            className={`mono-index mt-0.5 text-[10px] uppercase ${
              light ? "text-slate-300" : "text-muted"
            }`}
          >
            Batala · Punjab
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-3">
      <span
        className={`mono-index grid h-9 w-9 shrink-0 place-items-center text-xs font-medium ${
          light
            ? "border border-white/25 text-white"
            : "bg-primary text-white"
        }`}
        aria-hidden="true"
      >
        {initials || "BC"}
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-xl tracking-tight ${
            light ? "text-white" : "text-primary"
          }`}
        >
          {settings.brand_name}
        </span>
        <span
          className={`mono-index mt-0.5 text-[10px] uppercase ${
            light ? "text-slate-300" : "text-muted"
          }`}
        >
          Training Institute
        </span>
      </span>
    </span>
  );
}

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const { totalCount, openDrawer } = useCart();
  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about upcoming batches.`
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus to first interactive link inside the drawer
    const drawer = drawerRef.current;
    const focusables = drawer
      ? Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper-soft/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 py-1 focus-visible:outline-offset-4">
          <BrandMark settings={settings} />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-3.5 lg:flex xl:gap-5">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`editorial-link py-1 text-[13px] font-medium tracking-wide transition-colors ${
                  active
                    ? "text-primary font-semibold after:scale-x-100 after:bg-accent"
                    : "text-ink/75 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            className="tap-press relative inline-flex h-11 w-11 items-center justify-center border border-rule bg-white text-ink transition-colors hover:border-primary hover:text-primary"
            aria-label={`Open shopping cart (${totalCount} items)`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 && (
              <span className="mono-index absolute -right-1.5 -top-1.5 grid h-5 min-w-[20px] place-items-center bg-accent px-1 text-[10px] font-semibold text-white">
                {totalCount}
              </span>
            )}
          </button>

          {telHref && (
            <a
              href={telHref}
              className="tap-press hidden h-11 items-center gap-2 bg-primary px-4 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-accent xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="mono-index">{settings.phone}</span>
            </a>
          )}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-menu"
            className="tap-press inline-flex h-11 items-center gap-2 border border-rule bg-white px-3.5 text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-primary lg:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      <ScrollProgressRule />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-drawer"
            ref={drawerRef}
            id="mobile-primary-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[var(--header-h)] z-50 flex h-[calc(100dvh-var(--header-h))] flex-col justify-between overflow-y-auto bg-paper px-6 pt-6 pb-safe lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="divide-y divide-rule hairline-t hairline-b"
            >
              {NAV_LINKS.map((link, idx) => {
                const active = isActive(link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: Math.min(0.28, idx * 0.03),
                      duration: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className="tap-press flex min-h-[56px] items-center justify-between py-2 transition-colors hover:text-accent"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="mono-index text-xs text-accent">
                          0{idx + 1}
                        </span>
                        <span
                          className={`font-display text-3xl ${
                            active ? "italic text-accent" : "text-primary"
                          }`}
                        >
                          {link.label}
                        </span>
                      </span>
                      <ArrowUpRight className="h-5 w-5 text-muted" aria-hidden="true" />
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="mt-8 space-y-3 pt-4">
              {telHref && (
                <a
                  href={telHref}
                  className="tap-press flex min-h-[50px] w-full items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {settings.phone}</span>
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-press flex min-h-[50px] w-full items-center justify-center border border-primary px-5 text-xs font-semibold uppercase tracking-widest text-primary"
                >
                  WhatsApp Enquiry
                </a>
              )}
              {settings.address && (
                <p className="mono-index pt-2 text-center text-[10px] uppercase leading-relaxed text-muted">
                  {settings.address}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
