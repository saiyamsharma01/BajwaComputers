"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { useState } from "react";
import { ADMIN_NAV_GROUPS, ADMIN_RESOURCES } from "@/lib/admin/resources";

export function AdminSidebar({
  brandName,
  adminEmail,
  mode,
}: {
  brandName: string;
  adminEmail: string;
  mode: "supabase" | "local_dev";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col bg-primary text-slate-200">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <p className="text-sm font-bold text-white">{brandName}</p>
          <p className="text-[11px] text-amber-300">
            Admin Console {mode === "local_dev" ? "(Local Dev)" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid h-8 w-8 place-items-center rounded-md text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close admin menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4">
        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          aria-current={pathname === "/admin" ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/admin"
              ? "bg-white/15 text-white"
              : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>

        {ADMIN_NAV_GROUPS.map((group) => {
          const items = Object.values(ADMIN_RESOURCES).filter(
            (r) => r.group === group
          );
          return (
            <div key={group} className="mt-5">
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {group}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {items.map((item) => {
                  const href = `/admin/${item.key}`;
                  const active = pathname === href;
                  return (
                    <li key={item.key}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                          active
                            ? "bg-accent font-semibold text-white"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {item.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        <div className="mt-5 border-t border-white/10 pt-4">
          <Link
            href="/admin/settings"
            onClick={() => setOpen(false)}
            aria-current={pathname === "/admin/settings" ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              pathname === "/admin/settings"
                ? "bg-accent text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Site Settings</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/10 px-4 py-3">
        <p className="truncate text-xs text-slate-300">{adminEmail}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-200 bg-primary px-4 py-3 text-white lg:hidden">
        <span className="text-sm font-bold">{brandName} Admin</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold"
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
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
}
