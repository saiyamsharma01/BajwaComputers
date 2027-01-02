import type { Metadata } from "next";
import Link from "next/link";
import { Package, Search } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { FramedImage } from "@/components/FramedImage";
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
      <EditorialPageHeader
        index="04"
        kicker="Institute Store"
        title="Books &"
        italicWord="Accessories"
        subtitle="Add study material or lab accessories to your cart and submit an order request. Our desk confirms availability directly."
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      />

      <section className="bg-milk">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <OrderRequestPanel autoOpen={checkout === "1"} />

          <div className="mb-10 flex flex-col gap-4 pb-6 hairline-b md:flex-row md:items-center md:justify-between">
            <nav aria-label="Product categories" className="flex flex-wrap gap-2">
              <Link
                href={q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"}
                className={`mono-index px-4 py-2 text-[11px] uppercase transition-colors ${
                  !category
                    ? "bg-primary text-white"
                    : "border border-rule bg-paper-soft text-ink hover:border-primary"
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
                    className={`mono-index px-4 py-2 text-[11px] uppercase transition-colors ${
                      active
                        ? "bg-primary text-white"
                        : "border border-rule bg-paper-soft text-ink hover:border-primary"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </nav>

            <search>
              <form action="/shop" method="GET" className="flex">
                {category && (
                  <input type="hidden" name="category" value={category} />
                )}
                <input
                  type="search"
                  name="q"
                  defaultValue={q || ""}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="min-h-[42px] w-full border border-rule bg-white px-3.5 text-sm text-ink focus:border-primary focus:outline-none md:w-64"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-1.5 bg-primary px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-accent"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Go</span>
                </button>
              </form>
            </search>
          </div>

          {products.length === 0 ? (
            <div className="py-16 text-center hairline-b">
              <Package
                className="mx-auto h-9 w-9 text-muted"
                aria-hidden="true"
              />
              <p className="font-display mt-3 text-2xl text-primary">
                Catalog currently empty
              </p>
              <p className="mt-1 text-sm text-muted">
                {q || category
                  ? "Try clearing your search or category filter."
                  : "Visit our center desk in Umarpura, Batala for current study kits and computer accessories."}
              </p>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const img = product.image_urls?.[0];
                return (
                  <article key={product.id} className="group flex flex-col">
                    <Link
                      href={`/shop/${product.slug}`}
                      className="block overflow-hidden bg-paper"
                    >
                      {img ? (
                        <FramedImage
                          src={img}
                          alt={product.name}
                          aspectClass="aspect-square"
                          targetRatio={1}
                          fit="auto"
                          bgClass="bg-white"
                          sizes="(max-width: 640px) 100vw, 33vw"
                          imgClassName="transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="grid aspect-square w-full place-items-center text-muted">
                          <Package className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col pt-4 pb-5 hairline-b">
                      <h2 className="font-display text-2xl text-primary">
                        <Link
                          href={`/shop/${product.slug}`}
                          className="hover:italic"
                        >
                          {product.name}
                        </Link>
                      </h2>
                      <p className="mt-1.5 flex-1 text-sm text-muted">
                        {product.short_description}
                      </p>
                      <div className="mt-4 flex items-baseline gap-2.5">
                        <span className="mono-index text-base font-medium text-primary">
                          {formatCurrency(
                            Number(product.price),
                            product.currency
                          )}
                        </span>
                        {product.compare_at_price && (
                          <span className="mono-index text-xs text-muted line-through">
                            {formatCurrency(
                              Number(product.compare_at_price),
                              product.currency
                            )}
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
        </div>
      </section>
    </PublicShell>
  );
}
