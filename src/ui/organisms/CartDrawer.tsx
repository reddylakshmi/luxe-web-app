"use client";

import * as React from "react";
import Link from "next/link";

import { useCart } from "@/ui/hooks/useCart";
import { useUiStore } from "@/ui/hooks/useUiStore";
import { Price } from "../atoms/Price";

export function CartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useUiStore();
  const { cartQuery, removeItem } = useCart();

  React.useEffect(() => {
    if (!isCartDrawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeCartDrawer();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartDrawerOpen, closeCartDrawer]);

  const cart = cartQuery.data;
  const itemCount = cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[100] bg-obsidian/40 transition-opacity duration-300 ${
          isCartDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={`fixed right-0 top-0 z-[110] flex h-full w-full max-w-md flex-col bg-bone shadow-2xl transition-transform duration-300 ease-in-out ${
          isCartDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping bag"
        aria-modal="true"
        role="dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ash px-6 py-5">
          <h2 className="font-display text-heading font-light tracking-wide">
            Your Bag{itemCount > 0 && <span className="ml-1 text-slate">({itemCount})</span>}
          </h2>
          <button
            onClick={closeCartDrawer}
            aria-label="Close bag"
            className="text-slate transition-colors hover:text-obsidian"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartQuery.isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <span className="text-ui text-slate">Loading…</span>
            </div>
          ) : cartQuery.isError || !cart ? (
            <div className="flex h-40 items-center justify-center">
              <span className="text-ui text-slate">Unable to load bag.</span>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 pt-16 text-center">
              <svg className="h-16 w-16 text-ash" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
              </svg>
              <p className="text-body text-slate">Your bag is empty.</p>
              <button
                onClick={closeCartDrawer}
                className="text-ui underline transition-colors hover:text-obsidian"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-ash">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  {item.imageUrl && (
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-ash">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-ui font-medium leading-snug">{item.title}</p>
                    <p className="text-micro text-slate">Qty {item.quantity}</p>
                    <p className="text-ui font-medium">
                      <Price money={item.lineTotal} />
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem.mutate(item.id)}
                    disabled={removeItem.isPending}
                    aria-label={`Remove ${item.title}`}
                    className="self-start text-slate transition-colors hover:text-obsidian disabled:opacity-40"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer — only shown when cart has items */}
        {cart && cart.items.length > 0 && (
          <div className="space-y-4 border-t border-ash px-6 py-6">
            <div className="flex items-center justify-between">
              <span className="text-ui text-slate">Subtotal</span>
              <span className="text-ui font-medium">
                <Price money={cart.totals.subtotal} />
              </span>
            </div>
            <p className="text-micro text-slate">Shipping and taxes calculated at checkout.</p>
            <div className="flex flex-col gap-3">
              <Link
                href={"/checkout" as any}
                onClick={closeCartDrawer}
                className="block w-full rounded-md bg-obsidian py-3 text-center text-ui font-medium text-bone transition-colors hover:bg-obsidian/90"
              >
                Checkout
              </Link>
              <Link
                href={"/cart" as any}
                onClick={closeCartDrawer}
                className="block w-full rounded-md border border-ash py-3 text-center text-ui transition-colors hover:bg-ash"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
