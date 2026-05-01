import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { CartOrganism } from "@/ui/organisms/CartOrganism";

// ── Shared mock cart state ────────────────────────────────────────────────────

type MockCart = {
  id: string;
  currency: string;
  items: Array<{
    id: string;
    productId: string;
    variantId: string;
    sku: string;
    title: string;
    quantity: number;
    unitPrice: { currency: string; amount: number };
    lineTotal: { currency: string; amount: number };
  }>;
  promotions: Array<{
    code: string;
    discountTotal: { currency: string; amount: number };
  }>;
  totals: {
    subtotal: { currency: string; amount: number };
    discounts: { currency: string; amount: number };
    shipping: { currency: string; amount: number };
    tax: { currency: string; amount: number };
    total: { currency: string; amount: number };
  };
  updatedAt: string;
};

const emptyTotals = {
  subtotal:  { currency: "USD", amount: 0 },
  discounts: { currency: "USD", amount: 0 },
  shipping:  { currency: "USD", amount: 0 },
  tax:       { currency: "USD", amount: 0 },
  total:     { currency: "USD", amount: 0 }
};

let cart: MockCart = {
  id: "cart_test",
  currency: "USD",
  items: [],
  promotions: [],
  totals: emptyTotals,
  updatedAt: new Date().toISOString()
};

function resetCart() {
  cart = { id: "cart_test", currency: "USD", items: [], promotions: [], totals: emptyTotals, updatedAt: new Date().toISOString() };
}

// ── MSW GraphQL handlers ──────────────────────────────────────────────────────

const server = setupServer(
  graphql.query("GetCart", () =>
    HttpResponse.json({ data: { cart } })
  ),

  graphql.mutation("AddCartItem", () => {
    cart = {
      ...cart,
      items: [
        ...cart.items,
        {
          id: "item_1",
          productId: "p_1",
          variantId: "v_1",
          sku: "SKU-1",
          title: "Added item",
          quantity: 1,
          unitPrice: { currency: "USD", amount: 1000 },
          lineTotal: { currency: "USD", amount: 1000 }
        }
      ],
      updatedAt: new Date().toISOString()
    };
    return HttpResponse.json({ data: { addCartItem: { cart } } });
  }),

  graphql.mutation("RemoveCartItem", ({ variables }) => {
    const { itemId } = variables as { itemId: string };
    cart = {
      ...cart,
      items: cart.items.filter(i => i.id !== itemId),
      updatedAt: new Date().toISOString()
    };
    return HttpResponse.json({ data: { removeCartItem: { cart } } });
  }),

  graphql.mutation("ApplyPromoCode", ({ variables }) => {
    const { input } = variables as { input: { code: string } };
    cart = {
      ...cart,
      promotions: [
        ...cart.promotions,
        { code: input.code, discountTotal: { currency: "USD", amount: 500 } }
      ],
      updatedAt: new Date().toISOString()
    };
    return HttpResponse.json({ data: { applyPromoCode: { cart } } });
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => { server.resetHandlers(); resetCart(); });
afterAll(() => server.close());

// ── Test helpers ──────────────────────────────────────────────────────────────

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("CartOrganism", () => {
  it("adds item, removes item, applies promo code", async () => {
    const user = userEvent.setup();
    renderWithQuery(<CartOrganism />);

    expect(await screen.findByText("Your bag is empty.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add sample item" }));
    expect(await screen.findByText("Added item")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Promo code"), "SAVE10");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.getByText("SAVE10")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(await screen.findByText("Your bag is empty.")).toBeInTheDocument();
  });

  it("shows fallback on API failure", async () => {
    server.use(
      graphql.query("GetCart", () =>
        HttpResponse.json({ errors: [{ message: "Service unavailable" }] })
      )
    );
    renderWithQuery(<CartOrganism />);
    expect(await screen.findByText("Cart is temporarily unavailable")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View full cart" })).toBeInTheDocument();
  });
});
