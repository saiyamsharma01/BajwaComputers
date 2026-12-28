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

export default async function AdminDashboardPage() {
  let counts = {
    courses: 0,
    products: 0,
    orders: 0,
    students: 0,
    results: 0,
    employees: 0,
    blog: 0,
    enquiries: 0,
  };
  let recentEnquiries: Enquiry[] = [];
  let recentOrders: Order[] = [];
  let recentLogs: AuditLog[] = [];

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceSupabaseClient();
    const [c, p, o, s, r, e, b, q, re, ro, rl] = await Promise.all([
      supabase.from("courses").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("results").select("*", { count: "exact", head: true }),
      supabase.from("employees").select("*", { count: "exact", head: true }),
      supabase.from("blog_posts").select("*", { count: "exact", head: true }),
      supabase.from("enquiries").select("*", { count: "exact", head: true }),
      supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(6),
    ]);
    counts = {
      courses: c.count ?? 0,
      products: p.count ?? 0,
      orders: o.count ?? 0,
      students: s.count ?? 0,
      results: r.count ?? 0,
      employees: e.count ?? 0,
      blog: b.count ?? 0,
      enquiries: q.count ?? 0,
    };
    recentEnquiries = (re.data ?? []) as Enquiry[];
    recentOrders = (ro.data ?? []) as Order[];
    recentLogs = (rl.data ?? []) as AuditLog[];
  } else if (isLocalDevMode()) {
    const db = readLocalDb();
    counts = {
      courses: db.courses.length,
      products: db.products.length,
      orders: db.orders.length,
      students: db.students.length,
      results: db.results.length,
      employees: db.employees.length,
      blog: db.blog_posts.length,
      enquiries: db.enquiries.length,
    };
    recentEnquiries = db.enquiries.slice(0, 5);
    recentOrders = db.orders.slice(0, 5);
    recentLogs = db.audit_logs.slice(0, 6);
  }

  const statCards = [
    { label: "Courses", value: counts.courses, href: "/admin/courses" },
    { label: "Products", value: counts.products, href: "/admin/products" },
    { label: "Orders", value: counts.orders, href: "/admin/orders" },
    { label: "Students", value: counts.students, href: "/admin/students" },
    { label: "Results", value: counts.results, href: "/admin/results" },
    { label: "Employees", value: counts.employees, href: "/admin/employees" },
    { label: "Blog Posts", value: counts.blog, href: "/admin/blog" },
    { label: "Enquiries", value: counts.enquiries, href: "/admin/enquiries" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage all institute content, shop orders, students, results, staff, and site settings.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 font-serif text-4xl text-primary">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-primary hover:underline">
              View all →
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No enquiries yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentEnquiries.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.phone} • {item.source_type}
                    </p>
                  </div>
                  <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold uppercase text-primary ring-1 ring-slate-200">
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Order Requests</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-primary hover:underline">
              View all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No order requests yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{order.order_number}</p>
                    <p className="text-xs text-slate-500">
                      {order.customer_name} • {order.customer_phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold uppercase text-primary ring-1 ring-slate-200">
                    {order.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">Recent Activity</h2>
        {recentLogs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No admin activity recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {recentLogs.map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-slate-700">
                  <strong className="font-semibold text-primary">{log.action}</strong> on{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    {log.entity_type}
                  </code>
                </span>
                <span className="text-xs text-slate-500">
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
