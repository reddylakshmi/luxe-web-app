import { z } from "zod";

import {
  CartMutationResponseSchema,
  CartSchema,
  type Cart,
  type CartMutationResponse
} from "@/entities/cart";
import { GRAPHQL_ENDPOINT } from "@/config/env";
import { gqlFetch } from "@/lib/gqlFetch";
import {
  GET_CART,
  ADD_CART_ITEM,
  REMOVE_CART_ITEM,
  UPDATE_CART_ITEM_QUANTITY,
  APPLY_PROMO_CODE
} from "@/lib/gql/cartOperations";

// ── Input schemas (unchanged — used by hooks and components) ─────────────────

export const AddCartItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().positive()
});

export type AddCartItemInput = z.infer<typeof AddCartItemInputSchema>;

export const UpdateCartItemQuantityInputSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().positive()
});

export type UpdateCartItemQuantityInput = z.infer<typeof UpdateCartItemQuantityInputSchema>;

export const ApplyPromoInputSchema = z.object({
  code: z.string().min(1)
});

export type ApplyPromoInput = z.infer<typeof ApplyPromoInputSchema>;

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getCart(): Promise<Cart> {
  const data = await gqlFetch<{ cart: unknown }>(GRAPHQL_ENDPOINT, GET_CART, {
    cache: "no-store"
  });
  return CartSchema.parse(data.cart);
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function addCartItem(input: AddCartItemInput): Promise<CartMutationResponse> {
  const data = await gqlFetch<{ addCartItem: unknown }>(GRAPHQL_ENDPOINT, ADD_CART_ITEM, {
    variables: { input },
    cache: "no-store"
  });
  return CartMutationResponseSchema.parse(data.addCartItem);
}

export async function updateCartItemQuantity(
  input: UpdateCartItemQuantityInput
): Promise<CartMutationResponse> {
  const data = await gqlFetch<{ updateCartItemQuantity: unknown }>(
    GRAPHQL_ENDPOINT,
    UPDATE_CART_ITEM_QUANTITY,
    { variables: { input }, cache: "no-store" }
  );
  return CartMutationResponseSchema.parse(data.updateCartItemQuantity);
}

export async function removeCartItem(itemId: string): Promise<CartMutationResponse> {
  const data = await gqlFetch<{ removeCartItem: unknown }>(GRAPHQL_ENDPOINT, REMOVE_CART_ITEM, {
    variables: { itemId },
    cache: "no-store"
  });
  return CartMutationResponseSchema.parse(data.removeCartItem);
}

export async function applyPromoCode(input: ApplyPromoInput): Promise<CartMutationResponse> {
  const data = await gqlFetch<{ applyPromoCode: unknown }>(GRAPHQL_ENDPOINT, APPLY_PROMO_CODE, {
    variables: { input },
    cache: "no-store"
  });
  return CartMutationResponseSchema.parse(data.applyPromoCode);
}
