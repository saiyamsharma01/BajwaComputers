"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Menu,
  Phone,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartContext";
import { ScrollProgressRule } from "@/components/motion/MotionPrimitives";
import { isSoundOn, setSoundEnabled, sfx } from "@/lib/sound";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";
import type { SiteSettings } from "@/types/db";

const NAV_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/check-result", label: "Results" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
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

  return (
    <span className="group flex items-center gap-3">
      {logoSrc ? (
        <Image
          src={logoSrc}
          alt={`${settings.brand_name} emblem`}
          width={44}
          height={44}
          className={`h-11 w-11 shrink-0 rounded-full object-contain p-0.5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 ${
            light
              ? "border-2 border-cream bg-cream-soft"
              : "border-2 border-ink bg-cream-soft shadow-[2px_2px_0_#2B1B17]"
          }`}
          priority={!light}
        />
      ) : (
        <span
          className={`font-display grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 text-sm font-extrabold transition-transform duration-300 group-hover:-rotate-6 ${
            light
              ? "border-cream bg-mustard text-ink"
              : "border-ink bg-teal text-cream shadow-[2px_2px_0_#2B1B17]"
          }`}
          aria-hidden="true"
        >
          {initials || "BC"}
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg uppercase tracking-tight sm:text-xl ${
            light ? "text-cream" : "text-ink"
          }`}
        >
          {settings.brand_name}
        </span>
        <span
          className={`font-script text-sm font-bold leading-none ${
            light ? "text-mustard" : "text-tomato"
          }`}
        >
          Batala · Punjab
        </span>
      </span>
    </span>
  );
}

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const lastYRef = useRef(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  const { totalCount, openDrawer } = useCart();
  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about upcoming batches.`
  );

  useEffect(() => {
    setSoundOn(isSoundOn());
  }, []);

  // GSAP crisp entrance stagger for header elements
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-nav-item]", {
          y: -14,
          opacity: 0,
          duration: 0.55,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      });
    }, headerRef);
    return () => ctx.revert();
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) sfx.pop();
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 28);
      if (y > 160 && y > lastYRef.current + 8) {
        setHidden(true);
      } else if (y < lastYRef.current - 8 || y <= 80) {
        setHidden(false);
      }
      lastYRef.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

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

  const shouldHide = hidden && !menuOpen && !hasFocus;

  return (
    <header
      ref={headerRef}
      onFocus={() => setHasFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHasFocus(false);
        }
      }}
      className={`sticky top-0 z-40 transition-transform duration-300 ${
        shouldHide ? "-translate-y-full" : "translate-y-0"
      } ${
        scrolled
          ? "border-b-2 border-ink bg-cream/95 backdrop-blur-md"
          : "border-b-2 border-ink/20 bg-cream/92 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-[78px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          data-nav-item
          onClick={() => sfx.tap()}
          className="shrink-0 py-1 focus-visible:outline-offset-4"
        >
          <BrandMark settings={settings} />
        </Link>

        {/* Outlined Pill Nav Dock with Sliding Mustard layoutId Indicator */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-1 rounded-full border-2 border-ink bg-cream-soft p-1.5 shadow-[4px_4px_0_#2B1B17] lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            const highlighted = hoveredHref ? hoveredHref === link.href : active;
            return (
              <Link
                key={link.href}
                href={link.href}
                data-nav-item
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoveredHref(link.href)}
                onClick={() => sfx.tap()}
                className="font-display relative rounded-full px-3.5 py-2 text-[13px] font-bold uppercase tracking-wide text-ink transition-colors xl:px-4"
              >
                {highlighted && (
                  <motion.span
                    layoutId="nav-pill-indicator"
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    className={`absolute inset-0 rounded-full border-2 border-ink ${
                      active ? "bg-mustard" : "bg-pink/75"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-nav-item
            onClick={toggleSound}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundOn}
            className={`story-btn inline-flex h-11 w-11 items-center justify-center ${
              soundOn ? "bg-mustard text-ink" : "bg-cream-soft text-ink"
            }`}
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            data-nav-item
            onClick={() => {
              sfx.pop();
              openDrawer();
            }}
            className="story-btn relative inline-flex h-11 w-11 items-center justify-center bg-cream-soft text-ink"
            aria-label={`Open shopping cart (${totalCount} items)`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 && (
              <span className="mono-index absolute -right-1.5 -top-1.5 grid h-5 min-w-[20px] place-items-center rounded-full border-2 border-ink bg-tomato px-1 text-[11px] font-bold text-cream">
                {totalCount}
              </span>
            )}
          </button>

          <Link
            href="/contact"
            data-nav-item
            onClick={() => sfx.tap()}
            className="story-btn hidden h-11 items-center gap-2 bg-tomato px-5 font-display text-sm font-extrabold uppercase tracking-wide text-cream xl:inline-flex"
          >
            <span>Enquire now</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            ref={triggerRef}
            type="button"
            data-nav-item
            onClick={() => {
              sfx.pop();
              setMenuOpen((prev) => !prev);
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-menu"
            className="story-btn inline-flex h-11 items-center gap-2 bg-pink px-3.5 font-display text-sm font-extrabold uppercase text-ink lg:hidden"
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
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="grain-surface fixed inset-x-0 top-[var(--header-h)] z-50 flex h-[calc(100dvh-var(--header-h))] flex-col justify-between overflow-y-auto bg-teal px-6 pt-6 text-cream pb-safe lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="divide-y divide-cream/25 border-y-2 border-cream/30"
            >
              {[
                { href: "/", label: "Home" },
                ...NAV_LINKS,
                { href: "/verify-employee", label: "Verify employee" },
              ].map((link, idx) => {
                const active = isActive(link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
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
                      onClick={() => sfx.tap()}
                      className="flex min-h-[56px] items-center justify-between py-2 transition-colors hover:text-mustard"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="mono-index text-xs font-bold text-mustard">
                          0{idx + 1}
                        </span>
                        <span
                          className={`font-display text-3xl uppercase ${
                            active ? "text-mustard" : "text-cream"
                          }`}
                        >
                          {link.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 text-cream/80"
                        aria-hidden="true"
                      />
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="mt-8 space-y-3 pt-4">
              {telHref && (
                <a
                  href={telHref}
                  onClick={() => sfx.tap()}
                  className="story-btn flex min-h-[50px] w-full items-center justify-center gap-2 bg-mustard px-5 text-sm font-bold text-ink"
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
                  onClick={() => sfx.tap()}
                  className="story-btn flex min-h-[50px] w-full items-center justify-center bg-pink px-5 text-sm font-bold text-ink"
                >
                  WhatsApp enquiry
                </a>
              )}
              {settings.address && (
                <p className="pt-2 text-center text-sm leading-relaxed text-cream/85">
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
