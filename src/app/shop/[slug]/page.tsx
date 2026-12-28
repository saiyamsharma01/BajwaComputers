import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AddToCartButton } from "@/components/ShopClient";
import { getProductBySlug } from "@/lib/db/queries";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const mainImage = product.image_urls?.[0];
  const specEntries = Object.entries(product.specs ?? {});

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    sku: product.sku || undefined,
    offers: {
      "@type": "Offer",
      price: Number(product.price),
      priceCurrency: product.currency || "INR",
      availability:
        product.stock_qty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Shop</span>
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-surface">
              {mainImage ? (
                <Image
                  src={mainImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                  fetchPriority="high"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-slate-400">
                  <Package className="h-16 w-16" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="font-serif text-4xl text-primary sm:text-5xl">
              {product.name}
            </h1>
            {product.sku && (
              <p className="mt-2 text-xs font-medium text-slate-500">
                SKU: {product.sku}
              </p>
            )}
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-ink">
                {formatCurrency(Number(product.price), product.currency)}
              </span>
              {product.compare_at_price && (
                <span className="text-lg text-slate-400 line-through">
                  {formatCurrency(Number(product.compare_at_price), product.currency)}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {product.stock_qty > 0
                ? `${product.stock_qty} available`
                : "Currently out of stock"}
            </p>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {product.description || product.short_description}
            </p>

            <div className="mt-8 max-w-xs">
              <AddToCartButton product={product} fullWidth />
            </div>

            {specEntries.length > 0 && (
              <div className="mt-10 border-t border-slate-200 pt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
                  Specifications
                </h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-4 py-2.5">
                      <dt className="font-medium text-slate-600">{key}</dt>
                      <dd className="font-semibold text-ink">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
