"use client";

import * as React from "react";

import { useCart } from "@/ui/hooks/useCart";
import { useUiStore } from "@/ui/hooks/useUiStore";

import { Button } from "../atoms/Button";
import { ErrorBoundary } from "./ErrorBoundary";

function CartContent() {
  const { isCartDrawerOpen, closeCartDrawer } = useUiStore();
  const { cartQuery, addItem, removeItem, applyPromo } = useCart();
  const [promoCode, setPromoCode] = React.useState("");

  if (cartQuery.isLoading) {
    return <div className="rounded-md bg-warmWhite p-md text-ui">Loading cart…</div>;
  }

  if (cartQuery.isError || !cartQuery.data) {
    return (
      <div className="rounded-md border border-ash bg-warmWhite p-md">
        <h3 className="text-ui font-medium">Cart is temporarily unavailable</h3>
        <p className="mt-xs text-ui text-slate">You can still proceed to the full cart page.</p>
        <a className="mt-sm inline-block text-ui underline" href="/cart">
          View full cart
        </a>
      </div>
    );
  }

  const cart = cartQuery.data;

  return (
    <section aria-label="Mini cart" className="rounded-lg border border-ash bg-warmWhite p-md">
      <header className="flex items-center justify-between">
        <h2 className="text-ui font-medium">Bag</h2>
        {isCartDrawerOpen ? (
          <button className="text-ui underline" onClick={closeCartDrawer}>
            Close
          </button>
        ) : null}
      </header>

      <div className="mt-md space-y-sm">
        {cart.items.length === 0 ? (
          <p className="text-ui text-slate">Your bag is empty.</p>
        ) : (
          cart.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-md">
              <div>
                <div className="text-ui">{item.title}</div>
                <div className="text-ui text-slate">Qty: {item.quantity}</div>
              </div>
              <button
                className="text-ui underline"
                onClick={() => removeItem.mutate(item.id)}
                disabled={removeItem.isPending}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>

      {cart.promotions.length > 0 ? (
        <div className="mt-md rounded-md bg-goldMist p-sm">
          <div className="text-ui font-medium">Promotions</div>
          <ul className="mt-xs space-y-xs text-ui text-slate">
            {cart.promotions.map((p) => (
              <li key={p.code}>{p.code}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-lg flex items-center gap-sm">
        <input
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value)}
          placeholder="Promo code"
          className="h-10 w-full rounded-md border border-ash bg-bone px-3 text-ui outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian"
        />
        <Button
          variant="secondary"
          onClick={() => applyPromo.mutate(promoCode)}
          disabled={!promoCode || applyPromo.isPending}
        >
          Apply
        </Button>
      </div>

      <div className="mt-md flex gap-sm">
        <Button
          onClick={() =>
            addItem.mutate({
              productId: "p_1",
              variantId: "v_1",
              quantity: 1
            })
          }
          disabled={addItem.isPending}
        >
          Add sample item
        </Button>
        <a className="inline-flex h-10 items-center rounded-md px-4 text-sm underline" href="/checkout">
          Checkout
        </a>
      </div>
    </section>
  );
}

export function CartOrganism() {
  return (
    <ErrorBoundary
      name="CartOrganism"
      fallback={
        <div className="rounded-md border border-ash bg-warmWhite p-md">
          <h3 className="text-ui font-medium">Mini-bag is unavailable</h3>
          <p className="mt-xs text-ui text-slate">You can still manage items from the full bag.</p>
          <a className="mt-sm inline-block text-ui underline" href="/cart">
            View full cart
          </a>
        </div>
      }
    >
      <CartContent />
    </ErrorBoundary>
  );
}
