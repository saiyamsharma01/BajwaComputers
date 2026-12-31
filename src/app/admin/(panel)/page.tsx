import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  FileSpreadsheet,
  GraduationCap,
  Images,
  Inbox,
  Layers,
  MessageSquareQuote,
  Newspaper,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { readLocalDb } from "@/lib/db/local-store";
import {
  createServiceSupabaseClient,
  isLocalDevMode,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { formatDateDisplay } from "@/lib/utils";
import type { AuditLog, Enquiry, Order } from "@/types/db";

export const dynamic = "force-dynamic";

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (s === "new" || s === "pending") return "bg-amber-100 text-amber-900 border-amber-300";
  if (s === "confirmed" || s === "contacted" || s === "shipped") {
    return "bg-sky-100 text-sky-900 border-sky-300";
  }
  if (s === "resolved" || s === "delivered" || s === "pass" || s === "published") {
    return "bg-emerald-100 text-emerald-900 border-emerald-300";
  }
  return "bg-slate-100 text-slate-700 border-slate-300";
}

export default async function AdminDashboardPage() {
  const mode =
    isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY
      ? "supabase"
      : isLocalDevMode()
      ? "local_dev"
      : "unconfigured";

  let counts = {
    courses: 0,
    services: 0,
    products: 0,
    orders: 0,
    pendingOrders: 0,
    students: 0,
    results: 0,
    employees: 0,
    blog: 0,
    gallery: 0,
    reviews: 0,
    certificates: 0,
    enquiries: 0,
    newEnquiries: 0,
  };
  let recentEnquiries: Enquiry[] = [];
  let recentOrders: Order[] = [];
  let recentLogs: AuditLog[] = [];

  if (mode === "supabase") {
    const supabase = createServiceSupabaseClient();
    const [
      c,
      h,
      p,
      o,
      po,
      s,
      r,
      e,
      b,
      g,
      rv,
      cert,
      q,
      nq,
      re,
      ro,
      rl,
    ] = await Promise.all([
      supabase.from("courses").select("*", { count: "exact", head: true }),
      supabase.from("highlights").select("*", { count: "exact", head: true }).eq("section_type", "project"),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("results").select("*", { count: "exact", head: true }),
      supabase.from("employees").select("*", { count: "exact", head: true }),
      supabase.from("blog_posts").select("*", { count: "exact", head: true }),
      supabase.from("gallery_items").select("*", { count: "exact", head: true }),
      supabase.from("reviews").select("*", { count: "exact", head: true }),
      supabase.from("certificates").select("*", { count: "exact", head: true }),
      supabase.from("enquiries").select("*", { count: "exact", head: true }),
      supabase.from("enquiries").select("*", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(8),
    ]);
    counts = {
      courses: c.count ?? 0,
      services: h.count ?? 0,
      products: p.count ?? 0,
      orders: o.count ?? 0,
      pendingOrders: po.count ?? 0,
      students: s.count ?? 0,
      results: r.count ?? 0,
      employees: e.count ?? 0,
      blog: b.count ?? 0,
      gallery: g.count ?? 0,
      reviews: rv.count ?? 0,
      certificates: cert.count ?? 0,
      enquiries: q.count ?? 0,
      newEnquiries: nq.count ?? 0,
    };
    recentEnquiries = (re.data ?? []) as Enquiry[];
    recentOrders = (ro.data ?? []) as Order[];
    recentLogs = (rl.data ?? []) as AuditLog[];
  } else if (mode === "local_dev") {
    const db = readLocalDb();
    counts = {
      courses: db.courses.length,
      services: db.highlights.filter((h) => h.section_type === "project").length,
      products: db.products.length,
      orders: db.orders.length,
      pendingOrders: db.orders.filter((o) => o.status === "pending").length,
      students: db.students.length,
      results: db.results.length,
      employees: db.employees.length,
      blog: db.blog_posts.length,
      gallery: db.gallery_items.length,
      reviews: db.reviews.length,
      certificates: db.certificates.length,
      enquiries: db.enquiries.length,
      newEnquiries: db.enquiries.filter((e) => e.status === "new").length,
    };
    recentEnquiries = db.enquiries.slice(0, 5);
    recentOrders = db.orders.slice(0, 5);
    recentLogs = db.audit_logs.slice(0, 8);
  }

  const kpis = [
    { label: "Courses", value: counts.courses, href: "/admin/courses", icon: GraduationCap },
    { label: "Service Cards", value: counts.services, href: "/admin/highlights", icon: Layers },
    { label: "Products", value: counts.products, href: "/admin/products", icon: Package },
    {
      label: "Orders",
      value: counts.orders,
      sub: counts.pendingOrders > 0 ? `${counts.pendingOrders} pending` : undefined,
      href: "/admin/orders",
      icon: ShoppingBag,
    },
    { label: "Students", value: counts.students, href: "/admin/students", icon: UserCheck },
    { label: "Results", value: counts.results, href: "/admin/results", icon: FileSpreadsheet },
    { label: "Employees", value: counts.employees, href: "/admin/employees", icon: BadgeCheck },
    { label: "Blog Posts", value: counts.blog, href: "/admin/blog", icon: Newspaper },
    { label: "Gallery Photos", value: counts.gallery, href: "/admin/gallery", icon: Images },
    { label: "Reviews", value: counts.reviews, href: "/admin/reviews", icon: MessageSquareQuote },
    { label: "Certificates", value: counts.certificates, href: "/admin/certificates", icon: Award },
    {
      label: "Enquiries",
      value: counts.enquiries,
      sub: counts.newEnquiries > 0 ? `${counts.newEnquiries} new` : undefined,
      href: "/admin/enquiries",
      icon: Inbox,
    },
  ];

  const quickActions = [
    { label: "Add Course", href: "/admin/courses", icon: Plus },
    { label: "Add Service Card", href: "/admin/highlights", icon: Layers },
    { label: "Add Student", href: "/admin/students", icon: UserCheck },
    { label: "Issue Certificate", href: "/admin/certificate-studio", icon: Award },
    { label: "Bulk Result CSV", href: "/admin/results", icon: FileSpreadsheet },
    { label: "Add Product", href: "/admin/products", icon: Package },
    { label: "Site Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="space-y-8">
      {/* Header + Connection Status */}
      <div className="flex flex-col justify-between gap-4 border-b border-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="mono-index text-[11px] uppercase text-accent">
            Overview &amp; Live Content
          </span>
          <h1 className="font-display mt-1 text-4xl text-primary">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Everything on your public website updates dynamically from these records.
          </p>
        </div>
        <div
          className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium ${
            mode === "supabase"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : mode === "local_dev"
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : "border-red-300 bg-red-50 text-red-900"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              mode === "supabase"
                ? "bg-emerald-500"
                : mode === "local_dev"
                ? "bg-amber-500"
                : "bg-red-500"
            }`}
            aria-hidden="true"
          />
          <span className="mono-index text-[11px] uppercase">
            {mode === "supabase"
              ? "Supabase PostgreSQL Live"
              : mode === "local_dev"
              ? "Local Dev Store Active"
              : "DB Not Connected"}
          </span>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.label}
              href={act.href}
              className="tap-press inline-flex min-h-[40px] items-center gap-2 border border-rule bg-white px-4 text-xs font-semibold uppercase tracking-wider text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{act.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Sharp Editorial KPI Matrix */}
      <div className="grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group flex flex-col justify-between bg-white p-5 transition-colors hover:bg-paper-soft"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="mono-index text-[10px] uppercase text-muted">
                  {card.label}
                </span>
                <Icon
                  className="h-4 w-4 text-cobalt/70 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-2">
                <p className="font-display text-4xl text-primary">{card.value}</p>
                {card.sub ? (
                  <span className="mono-index bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-900">
                    {card.sub}
                  </span>
                ) : (
                  <ArrowUpRight
                    className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cobalt"
                    aria-hidden="true"
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Enquiries & Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-rule bg-white">
          <div className="flex items-center justify-between border-b border-rule px-5 py-4">
            <h2 className="font-display text-xl text-primary">Recent Enquiries</h2>
            <Link
              href="/admin/enquiries"
              className="mono-index text-[11px] uppercase text-cobalt hover:text-accent"
            >
              View all →
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">
              No enquiries received yet. Enquiries from your Contact and Course forms appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-rule">
              {recentEnquiries.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-paper-soft"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.phone} · {item.source_type}
                    </p>
                  </div>
                  <span
                    className={`mono-index shrink-0 border px-2 py-0.5 text-[10px] uppercase ${statusTone(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-rule bg-white">
          <div className="flex items-center justify-between border-b border-rule px-5 py-4">
            <h2 className="font-display text-xl text-primary">Recent Order Requests</h2>
            <Link
              href="/admin/orders"
              className="mono-index text-[11px] uppercase text-cobalt hover:text-accent"
            >
              View all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">
              No order requests yet. Shop orders placed on the website appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-rule">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-paper-soft"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {order.order_number} · {order.customer_name}
                    </p>
                    <p className="text-xs text-muted">
                      {order.customer_phone} · ₹{order.total_amount}
                    </p>
                  </div>
                  <span
                    className={`mono-index shrink-0 border px-2 py-0.5 text-[10px] uppercase ${statusTone(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Audit Activity Feed */}
      <section className="border border-rule bg-white">
        <div className="border-b border-rule px-5 py-4">
          <h2 className="font-display text-xl text-primary">Recent Admin Activity</h2>
        </div>
        {recentLogs.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">
            No changes logged yet. Every create, edit, delete, and CSV import is recorded here.
          </p>
        ) : (
          <ul className="divide-y divide-rule text-sm">
            {recentLogs.map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              >
                <span className="text-ink">
                  <strong className="mono-index mr-2 bg-paper px-1.5 py-0.5 text-[10px] uppercase text-primary">
                    {log.action}
                  </strong>
                  <span>{log.entity_type}</span>
                </span>
                <span className="mono-index text-[11px] text-muted">
                  {formatDateDisplay(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
