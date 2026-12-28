import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Package, Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AddToCartButton, OrderRequestPanel } from "@/components/ShopClient";
import {
  getProductCategories,
  getProducts,
  getSiteSettings,
} from "@/lib/db/queries";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Shop",
    description: `Browse books, study material, and computer accessories from ${settings.brand_name}.`,
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; checkout?: string }>;
}) {
  const { category, q, checkout } = await searchParams;
  const [categories, products] = await Promise.all([
    getProductCategories(),
    getProducts({ categorySlug: category, query: q }),
  ]);

  return (
    <PublicShell>
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Institute Store
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Shop
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-200">
              Add books, study kits, or accessories to your cart and submit an order
              request. Payment and pickup/delivery are confirmed directly by our staff.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <OrderRequestPanel autoOpen={checkout === "1"} />

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Product categories" className="flex flex-wrap gap-2">
            <Link
              href={q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                !category
                  ? "bg-primary text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All
            </Link>
            {categories.map((cat) => {
              const active = category === cat.slug;
              const href = q
                ? `/shop?category=${encodeURIComponent(cat.slug)}&q=${encodeURIComponent(q)}`
                : `/shop?category=${encodeURIComponent(cat.slug)}`;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    active
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>

          <search>
            <form action="/shop" method="GET" className="flex gap-2">
              {category && <input type="hidden" name="category" value={category} />}
              <input
                type="search"
                name="q"
                defaultValue={q || ""}
                placeholder="Search products..."
                aria-label="Search products"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-ink focus:border-primary focus:outline-none md:w-64"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Search</span>
              </button>
            </form>
          </search>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-ink">
              No products available yet
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {q || category
                ? "Try clearing your search or category filter."
                : "Products added in Admin → Products will appear here automatically."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const img = product.image_urls?.[0];
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-lg"
                >
                  <Link
                    href={`/shop/${product.slug}`}
                    className="relative block h-52 bg-slate-100"
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-slate-400">
                        <Package className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-bold text-ink">
                      <Link href={`/shop/${product.slug}`} className="hover:text-primary">
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-1.5 flex-1 text-sm text-slate-600">
                      {product.short_description}
                    </p>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(Number(product.price), product.currency)}
                      </span>
                      {product.compare_at_price && (
                        <span className="text-sm text-slate-400 line-through">
                          {formatCurrency(Number(product.compare_at_price), product.currency)}
                        </span>
                      )}
                    </div>
                    <div className="mt-4">
                      <AddToCartButton product={product} fullWidth />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
