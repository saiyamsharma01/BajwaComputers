"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Loader2, ShoppingBag, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartContext";
import {
  isTurnstileClientEnabled,
  TurnstileWidget,
} from "@/components/security/TurnstileWidget";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/db";

export function AddToCartButton({
  product,
  fullWidth = false,
}: {
  product: Product;
  fullWidth?: boolean;
}) {
  const { addItem } = useCart();
  const outOfStock = product.stock_qty <= 0;

  return (
    <button
      type="button"
      disabled={outOfStock}
      onClick={() =>
        addItem({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: Number(product.price),
          currency: product.currency || "INR",
          imageUrl: product.image_urls?.[0] ?? null,
          stockQty: product.stock_qty,
        })
      }
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:bg-slate-300 ${
        fullWidth ? "w-full" : ""
      }`}
    >
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
    </button>
  );
}

export function OrderRequestPanel({ autoOpen }: { autoOpen?: boolean }) {
  const { items, subtotal, clearCart, removeItem } = useCart();
  const [open, setOpen] = useState(Boolean(autoOpen));
  const [startedAt, setStartedAt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const needsTurnstile = isTurnstileClientEnabled();
  const [confirmation, setConfirmation] = useState<{
    order_number: string;
    total_amount: number;
    currency: string;
  } | null>(null);

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (autoOpen) setOpen(true);
  }, [autoOpen]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: String(fd.get("customer_name") || ""),
          customer_email: String(fd.get("customer_email") || ""),
          customer_phone: String(fd.get("customer_phone") || ""),
          shipping_address: String(fd.get("shipping_address") || ""),
          notes: String(fd.get("notes") || ""),
          items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
          website: String(fd.get("website") || ""),
          started_at: startedAt,
          turnstile_token: turnstileToken || "",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        order_number?: string;
        total_amount?: number;
        currency?: string;
        error?: string;
      };
      if (!res.ok || !json.order_number) {
        setError(json.error || "Could not submit your order request.");
        return;
      }

      setConfirmation({
        order_number: json.order_number,
        total_amount: json.total_amount ?? subtotal,
        currency: json.currency || "INR",
      });
      clearCart();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((k) => k + 1);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        className="mb-10 border border-emerald-300 bg-emerald-50 p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-emerald-900">
              Order Request Submitted!
            </h2>
            <p className="mt-1 text-sm text-emerald-800">
              Reference number:{" "}
              <strong className="font-mono">{confirmation.order_number}</strong> •
              Total:{" "}
              <strong>
                {formatCurrency(confirmation.total_amount, confirmation.currency)}
              </strong>
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Our team will call or message you to confirm availability and pickup/delivery.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!open && items.length === 0) return null;

  return (
    <section
      id="order-request"
      className="mb-12 border border-rule bg-paper p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-2xl text-primary">Order Request Form</h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-xs font-semibold text-primary hover:underline"
        >
          {open ? "Hide form" : "Open form"}
        </button>
      </div>

      {open && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600">
              Selected Items ({items.length})
            </h3>
            {items.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Add items from the catalog below to place an order request.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 border border-rule bg-white p-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={44}
                          height={44}
                          className="h-11 w-11 rounded-md object-cover"
                        />
                      )}
                      <div>
                        <Link
                          href={`/shop/${item.slug}`}
                          className="font-semibold text-ink hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          Qty {item.quantity} × {formatCurrency(item.price, item.currency)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
                <li className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-primary">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(subtotal, items[0]?.currency || "INR")}</span>
                </li>
              </ul>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="ord-website">Website</label>
              <input id="ord-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cust-name" className="text-sm font-medium text-ink">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="cust-name"
                  name="customer_name"
                  required
                  autoComplete="name"
                  className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-3 text-base"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cust-phone" className="text-sm font-medium text-ink">
                  Phone / WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  id="cust-phone"
                  name="customer_phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-3 text-base"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust-email" className="text-sm font-medium text-ink">
                Email <span className="text-xs font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="cust-email"
                name="customer_email"
                type="email"
                autoComplete="email"
                className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-3 text-base"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust-address" className="text-sm font-medium text-ink">
                Delivery Address (or write &ldquo;Institute Pickup&rdquo;) <span className="text-red-600">*</span>
              </label>
              <textarea
                id="cust-address"
                name="shipping_address"
                required
                minLength={10}
                rows={2}
                autoComplete="street-address"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust-notes" className="text-sm font-medium text-ink">
                Notes <span className="text-xs font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="cust-notes"
                name="notes"
                type="text"
                className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-3 text-base"
              />
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <TurnstileWidget
              action="order"
              resetKey={turnstileResetKey}
              onToken={setTurnstileToken}
            />

            <button
              type="submit"
              disabled={
                submitting ||
                items.length === 0 ||
                (needsTurnstile && !turnstileToken)
              }
              className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-accent px-7 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? "Submitting..." : "Submit Order Request"}</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
