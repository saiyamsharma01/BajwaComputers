"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BadgeCheck,
  ExternalLink,
  FileBadge2,
  FileSpreadsheet,
  FolderOpen,
  GraduationCap,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Package,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Tags,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { can } from "@/lib/admin/permissions";
import { ADMIN_NAV_GROUPS, ADMIN_RESOURCES } from "@/lib/admin/resources";

const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  SlidersHorizontal,
  Layers,
  GraduationCap,
  Users,
  Award,
  Images,
  MessageSquareQuote,
  Tags,
  Package,
  ShoppingBag,
  UserCheck,
  FileSpreadsheet,
  BadgeCheck,
  FolderOpen,
  Newspaper,
  Inbox,
};

export function AdminSidebar({
  brandName,
  adminEmail,
  role = "editor",
  mode,
  badges,
}: {
  brandName: string;
  adminEmail: string;
  role?: "super_admin" | "editor";
  mode: "supabase" | "local_dev";
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col bg-primary text-slate-200">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate font-display text-lg text-white">{brandName}</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mode === "supabase" ? "bg-emerald-400" : "bg-amber-400"
              }`}
              aria-hidden="true"
            />
            <span className="mono-index text-[10px] uppercase text-slate-300">
              {mode === "supabase" ? "Live Supabase" : "Local Dev DB"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid h-8 w-8 shrink-0 place-items-center text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close admin menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4">
        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          aria-current={pathname === "/admin" ? "page" : undefined}
          className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/admin"
              ? "bg-accent text-white"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>

        {ADMIN_NAV_GROUPS.map((group) => {
          const items = Object.values(ADMIN_RESOURCES).filter(
            (r) => r.group === group && can(role, r.key, "read")
          );
          if (items.length === 0) return null;
          return (
            <div key={group} className="mt-5">
              <p className="mono-index px-3 text-[10px] uppercase text-slate-400">
                {group}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {items.map((item) => {
                  const href = `/admin/${item.key}`;
                  const active = pathname === href;
                  const Icon = ICON_MAP[item.icon] || Layers;
                  const badgeCount = badges?.[item.key] ?? 0;
                  return (
                    <li key={item.key}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between gap-2 px-3 py-1.5 text-sm transition-colors ${
                          active
                            ? "bg-white/15 font-semibold text-white"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              active ? "text-amber-300" : "text-slate-400"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.title}</span>
                        </span>
                        {badgeCount > 0 && (
                          <span className="mono-index shrink-0 bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            {badgeCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {group === "Students & Staff" && role === "super_admin" && (
                <ul className="mt-0.5">
                  <li>
                    <Link
                      href="/admin/certificate-studio"
                      onClick={() => setOpen(false)}
                      aria-current={
                        pathname === "/admin/certificate-studio" ? "page" : undefined
                      }
                      className={`flex items-center gap-2.5 px-3 py-1.5 text-sm transition-colors ${
                        pathname === "/admin/certificate-studio"
                          ? "bg-white/15 font-semibold text-white"
                          : "text-amber-200 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <FileBadge2
                        className="h-3.5 w-3.5 shrink-0 text-amber-300"
                        aria-hidden="true"
                      />
                      <span className="truncate">Issue Certificate</span>
                    </Link>
                  </li>
                </ul>
              )}
            </div>
          );
        })}

        <div className="mt-5 border-t border-white/12 pt-4">
          {role === "super_admin" && (
            <Link
              href="/admin/settings"
              onClick={() => setOpen(false)}
              aria-current={pathname === "/admin/settings" ? "page" : undefined}
              className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors ${
                pathname === "/admin/settings"
                  ? "bg-white/15 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Settings className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>Site Settings</span>
            </Link>
          )}
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
        </div>
      </nav>

      {/* Account Footer */}
      <div className="border-t border-white/12 px-4 py-3.5">
        <p className="truncate text-xs font-medium text-white">{adminEmail}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-2 border border-white/15 bg-white/5 px-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/15"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 bg-primary px-4 py-3 text-white lg:hidden">
        <div className="min-w-0">
          <span className="font-display text-lg">{brandName}</span>
          <span className="mono-index ml-2 text-[10px] uppercase text-amber-300">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-white/20 bg-white/10 px-3 text-xs font-semibold uppercase tracking-wider"
          aria-label="Open admin menu"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>

      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
}
