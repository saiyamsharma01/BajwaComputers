import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { AddToCartButton } from "@/components/ShopClient";
import { getProductBySlug } from "@/lib/db/queries";
import { safeJsonLd } from "@/lib/security/http";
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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/shop"
            className="editorial-link mono-index text-[11px] uppercase text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>

          <div className="mt-10 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative aspect-square overflow-hidden bg-paper">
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
                  <div className="grid h-full w-full place-items-center text-muted">
                    <Package className="h-16 w-16" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6">
              {product.sku && (
                <p className="mono-index text-[11px] uppercase text-accent">
                  SKU {product.sku}
                </p>
              )}
              <h1 className="display-hero mt-2 text-primary">{product.name}</h1>

              <div className="mt-6 flex items-baseline gap-3">
                <span className="mono-index text-2xl font-medium text-ink">
                  {formatCurrency(Number(product.price), product.currency)}
                </span>
                {product.compare_at_price && (
                  <span className="mono-index text-base text-muted line-through">
                    {formatCurrency(
                      Number(product.compare_at_price),
                      product.currency
                    )}
                  </span>
                )}
              </div>
              <p className="mono-index mt-2 text-[11px] uppercase text-muted">
                {product.stock_qty > 0
                  ? `${product.stock_qty} available`
                  : "Out of stock"}
              </p>

              <p className="mt-6 text-base leading-relaxed text-ink/80">
                {product.description || product.short_description}
              </p>

              <div className="mt-8 max-w-xs">
                <AddToCartButton product={product} fullWidth />
              </div>

              {specEntries.length > 0 && (
                <div className="mt-10 pt-6 hairline-t">
                  <h2 className="mono-index text-[11px] uppercase text-accent">
                    Specifications
                  </h2>
                  <dl className="mt-4 divide-y divide-rule text-sm">
                    {specEntries.map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-4 py-3">
                        <dt className="text-muted">{key}</dt>
                        <dd className="font-medium text-ink">{String(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
