"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { useCart } from "@/components/CartContext";
import { formatCurrency } from "@/lib/utils";

export function CartDrawer() {
  const { items, subtotal, isDrawerOpen, closeDrawer, updateQty, removeItem } =
    useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          key="cart-overlay"
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[100dvh] w-full max-w-md flex-col border-l border-rule bg-paper-soft shadow-2xl"
          >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="grid h-11 w-11 place-items-center text-muted hover:bg-paper hover:text-ink"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag
                className="h-12 w-12 text-slate-300"
                aria-hidden="true"
              />
              <p className="mt-4 text-base font-semibold text-ink">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Browse books, notes, and accessories in our shop.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex min-h-[46px] items-center bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-4 border border-rule bg-white p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-paper-soft">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-xs text-slate-400">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-ink hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-slate-400 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-rule">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.quantity - 1)
                          }
                          className="grid h-8 w-8 place-items-center text-slate-600 hover:bg-slate-50"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[28px] text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.quantity + 1)
                          }
                          className="grid h-8 w-8 place-items-center text-slate-600 hover:bg-slate-50"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-primary">
                        {formatCurrency(item.price * item.quantity, item.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-surface px-6 py-5">
            <div className="flex items-center justify-between text-base font-bold text-ink">
              <span>Estimated Total</span>
              <span>{formatCurrency(subtotal, items[0]?.currency || "INR")}</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Final total and availability are confirmed by the institute after
              your order request.
            </p>
            <Link
              href="/shop?checkout=1"
              onClick={closeDrawer}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center bg-accent px-5 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-hover"
            >
              Proceed to Order Request
            </Link>
          </div>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
