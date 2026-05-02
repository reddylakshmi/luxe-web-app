/**
 * Reusable MSW GraphQL handler factories.
 * Import these in test files to compose a server with only the handlers you need.
 */

import { graphql, HttpResponse } from "msw";
import { makeCart, makeReview } from "./factories";
import type { Cart } from "@/entities/cart";

// ── Cart handlers ─────────────────────────────────────────────────────────────

export function cartQueryHandler(cart: Cart) {
  return graphql.query("GetCart", () =>
    HttpResponse.json({ data: { cart } })
  );
}

export function cartQueryErrorHandler() {
  return graphql.query("GetCart", () =>
    HttpResponse.json({ errors: [{ message: "Service unavailable" }] })
  );
}

export function addCartItemHandler(getCart: () => Cart) {
  return graphql.mutation("AddCartItem", () =>
    HttpResponse.json({ data: { addCartItem: { cart: getCart() } } })
  );
}

export function removeCartItemHandler(getCart: () => Cart) {
  return graphql.mutation("RemoveCartItem", () =>
    HttpResponse.json({ data: { removeCartItem: { cart: getCart() } } })
  );
}

export function applyPromoHandler(getCart: () => Cart) {
  return graphql.mutation("ApplyPromoCode", () =>
    HttpResponse.json({ data: { applyPromoCode: { cart: getCart() } } })
  );
}

// ── Product review handlers ───────────────────────────────────────────────────

export function reviewsHandler(productId: string, reviews = [makeReview()], total = 1) {
  return graphql.query("GetProductReviews", () =>
    HttpResponse.json({
      data: {
        productReviews: {
          items: reviews,
          page: 1,
          pageSize: 6,
          totalItems: total,
        },
      },
    })
  );
}

export function reviewsErrorHandler() {
  return graphql.query("GetProductReviews", () =>
    HttpResponse.json({ data: { productReviews: { items: [], page: 1, pageSize: 6, totalItems: 0 } } })
  );
}

// ── Engagement handlers ───────────────────────────────────────────────────────

export function customerPhotosHandler(photos: unknown[] = []) {
  return graphql.query("GetCustomerPhotos", () =>
    HttpResponse.json({ data: { customerPhotos: photos } })
  );
}

export function wearItWithHandler(products: unknown[] = []) {
  return graphql.query("GetWearItWith", () =>
    HttpResponse.json({ data: { wearItWith: products } })
  );
}

export function alsoLikedHandler(products: unknown[] = []) {
  return graphql.query("GetCustomersAlsoLiked", () =>
    HttpResponse.json({ data: { customersAlsoLiked: products } })
  );
}

export function alsoPurchasedHandler(products: unknown[] = []) {
  return graphql.query("GetCustomersAlsoPurchased", () =>
    HttpResponse.json({ data: { customersAlsoPurchased: products } })
  );
}

export function nearbyStoresHandler(stores: unknown[] = []) {
  return graphql.query("GetNearbyStores", () =>
    HttpResponse.json({ data: { nearbyStores: stores } })
  );
}

// ── Auth handlers ─────────────────────────────────────────────────────────────

export function loginSuccessHandler(user: unknown, token: string) {
  return graphql.mutation("Login", () =>
    HttpResponse.json({ data: { login: { user, token, error: null } } })
  );
}

export function loginErrorHandler(message = "Invalid credentials") {
  return graphql.mutation("Login", () =>
    HttpResponse.json({ data: { login: { user: null, token: null, error: message } } })
  );
}
