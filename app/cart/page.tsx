"use client";

import * as React from "react";
import Link from "next/link";

import { useCart } from "@/ui/hooks/useCart";
import { Price } from "@/ui/atoms/Price";
import { Button } from "@/ui/atoms/Button";

export const dynamic = "force-dynamic";

function CartPage() {
  const { cartQuery, removeItem, updateQuantity, applyPromo } = useCart();
  const [promoCode, setPromoCode] = React.useState("");
  const [promoError, setPromoError] = React.useState("");

  const cart = cartQuery.data;

  if (cartQuery.isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-16">
        <h1 className="mb-8 font-display text-display font-light tracking-tight">Your Bag</h1>
        <p className="text-ui text-slate">Loading…</p>
      </main>
    );
  }

  if (cartQuery.isError || !cart) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-16">
        <h1 className="mb-8 font-display text-display font-light tracking-tight">Your Bag</h1>
        <p className="text-ui text-slate">Unable to load your bag. Please try again.</p>
      </main>
    );
  }

  async function handleApplyPromo() {
    setPromoError("");
    try {
      await applyPromo.mutateAsync(promoCode.trim());
      setPromoCode("");
    } catch (err: unknown) {
      setPromoError(err instanceof Error ? err.message : "Invalid promo code.");
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 font-display text-display font-light tracking-tight">Your Bag</h1>

      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-6 py-24 text-center">
          <svg className="h-20 w-20 text-ash" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
          </svg>
          <p className="text-body text-slate">Your bag is empty.</p>
          <Link
            href={"/products" as any}
            className="rounded-md bg-obsidian px-8 py-3 text-ui font-medium text-bone transition-colors hover:bg-obsidian/90"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Cart items */}
          <div className="lg:col-span-2">
            <ul className="divide-y divide-ash">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-5 py-6">
                  {item.imageUrl && (
                    <div className="h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-ash">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-ui font-medium leading-snug">{item.title}</p>
                      <p className="shrink-0 text-ui font-medium">
                        <Price money={item.lineTotal} />
                      </p>
                    </div>
                    <p className="text-micro text-slate">
                      <Price money={item.unitPrice} /> each
                    </p>

                    {/* Quantity controls */}
                    <div className="mt-auto flex items-center gap-4">
                      <div className="flex items-center rounded-md border border-ash">
                        <button
                          onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                          disabled={updateQuantity.isPending || item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="px-3 py-1.5 text-ui transition-colors hover:bg-ash disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center text-ui">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                          disabled={updateQuantity.isPending}
                          aria-label="Increase quantity"
                          className="px-3 py-1.5 text-ui transition-colors hover:bg-ash disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem.mutate(item.id)}
                        disabled={removeItem.isPending}
                        className="text-micro text-slate underline transition-colors hover:text-obsidian disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href={"/products" as any}
              className="mt-4 inline-block text-ui text-slate underline transition-colors hover:text-obsidian"
            >
              ← Continue Shopping
            </Link>
          </div>

          {/* Order summary */}
          <div className="rounded-xl border border-ash bg-warmWhite p-6 lg:sticky lg:top-28 lg:self-start">
            <h2 className="mb-5 font-display text-heading font-light tracking-wide">Order Summary</h2>

            <div className="space-y-3 text-ui">
              <div className="flex justify-between">
                <span className="text-slate">Subtotal</span>
                <span><Price money={cart.totals.subtotal} /></span>
              </div>
              {cart.totals.discounts.amount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Discounts</span>
                  <span>−<Price money={cart.totals.discounts} /></span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate">Shipping</span>
                <span>
                  {cart.totals.shipping.amount === 0 ? "Free" : <Price money={cart.totals.shipping} />}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate">Tax</span>
                <span><Price money={cart.totals.tax} /></span>
              </div>
              <div className="flex justify-between border-t border-ash pt-3 font-medium">
                <span>Total</span>
                <span><Price money={cart.totals.total} /></span>
              </div>
            </div>

            {/* Promotions applied */}
            {cart.promotions.length > 0 && (
              <div className="mt-4 rounded-md bg-goldMist px-4 py-3 text-micro text-slate">
                {cart.promotions.map((p) => (
                  <div key={p.code}>
                    <span className="font-medium">{p.code}</span>
                    {p.description && ` — ${p.description}`}
                  </div>
                ))}
              </div>
            )}

            {/* Promo code */}
            <div className="mt-5 flex gap-2">
              <input
                value={promoCode}
                onChange={(e) => { setPromoCode(e.target.value); setPromoError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                placeholder="Promo code"
                className="h-10 flex-1 rounded-md border border-ash bg-bone px-3 text-ui outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian"
              />
              <Button
                variant="secondary"
                onClick={handleApplyPromo}
                disabled={!promoCode.trim() || applyPromo.isPending}
              >
                Apply
              </Button>
            </div>
            {promoError && <p className="mt-1.5 text-micro text-merlot">{promoError}</p>}

            <Link
              href={"/checkout" as any}
              className="mt-5 block w-full rounded-md bg-obsidian py-3 text-center text-ui font-medium text-bone transition-colors hover:bg-obsidian/90"
            >
              Checkout
            </Link>

            <p className="mt-3 text-center text-micro text-slate">Free shipping on orders over $200</p>
          </div>
        </div>
      )}
    </main>
  );
}

export default CartPage;
