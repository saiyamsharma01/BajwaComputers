"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartContext";
import { formatTelUrl } from "@/lib/utils";
import type { SiteSettings } from "@/types/db";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/shop", label: "Shop" },
  { href: "/check-result", label: "Results" },
  { href: "/verify-employee", label: "Verify Staff" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function BrandMark({
  settings,
  light = false,
}: {
  settings: SiteSettings;
  light?: boolean;
}) {
  const logoSrc = light ? settings.logo_dark_url || settings.logo_url : settings.logo_url;
  const initials = settings.brand_name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (logoSrc) {
    return (
      <span className="flex items-center gap-2.5">
        <Image
          src={logoSrc}
          alt={`${settings.brand_name} logo`}
          width={44}
          height={44}
          className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5 shadow-sm"
          priority={!light}
        />
        <span className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-bold tracking-tight ${
              light ? "text-white" : "text-primary"
            }`}
          >
            {settings.brand_name}
          </span>
          <span
            className={`mt-0.5 text-[11px] font-medium ${
              light ? "text-slate-300" : "text-slate-500"
            }`}
          >
            Batala, Punjab
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold tracking-tight ${
          light
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-primary text-white"
        }`}
        aria-hidden="true"
      >
        {initials || "BC"}
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-[15px] font-bold tracking-tight ${
            light ? "text-white" : "text-primary"
          }`}
        >
          {settings.brand_name}
        </span>
        <span
          className={`mt-0.5 text-[11px] font-medium ${
            light ? "text-slate-300" : "text-slate-500"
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
  const { totalCount, openDrawer } = useCart();
  const telHref = formatTelUrl(settings.phone);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-md py-1 focus-visible:outline-offset-4"
        >
          <BrandMark settings={settings} />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-primary font-semibold after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent"
                    : "text-slate-600 hover:bg-slate-50 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-primary"
            aria-label={`Open shopping cart (${totalCount} items)`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                {totalCount}
              </span>
            )}
          </button>

          {telHref && (
            <a
              href={telHref}
              className="hidden h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover xl:inline-flex"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-menu"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-primary-menu"
          className="border-t border-slate-200 bg-white lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-slate-100 font-semibold text-primary border-l-2 border-accent"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {telHref && (
              <a
                href={telHref}
                className="mt-2 flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.phone}</span>
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
