"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Cart } from "@/entities/cart";
import {
  addCartItem,
  applyPromoCode,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
  type AddCartItemInput
} from "@/adapters/cart/CartApi";

const cartKey = ["cart"] as const;

export function useCart() {
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: cartKey,
    queryFn: getCart
  });

  const addItem = useMutation({
    mutationFn: (input: AddCartItemInput) => addCartItem(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: cartKey });
      const prev = queryClient.getQueryData<Cart>(cartKey);
      if (prev) {
        // optimistic: append a placeholder item
        const optimistic: Cart = {
          ...prev,
          items: [
            ...prev.items,
            {
              id: `optimistic-${Date.now()}`,
              productId: input.productId,
              variantId: input.variantId,
              sku: input.variantId,
              title: "Added item",
              quantity: input.quantity,
              unitPrice: prev.totals.subtotal,
              lineTotal: prev.totals.subtotal
            }
          ],
          updatedAt: new Date().toISOString()
        };
        queryClient.setQueryData(cartKey, optimistic);
      }
      return { prev };
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(cartKey, ctx.prev);
    },
    onSuccess: (res) => {
      queryClient.setQueryData(cartKey, res.cart);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKey });
    }
  });

  const removeItem = useMutation({
    mutationFn: (itemId: string) => removeCartItem(itemId),
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: cartKey });
      const prev = queryClient.getQueryData<Cart>(cartKey);
      if (prev) {
        queryClient.setQueryData<Cart>(cartKey, {
          ...prev,
          items: prev.items.filter((i) => i.id !== itemId),
          updatedAt: new Date().toISOString()
        });
      }
      return { prev };
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(cartKey, ctx.prev);
    },
    onSuccess: (res) => {
      queryClient.setQueryData(cartKey, res.cart);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKey });
    }
  });

  const applyPromo = useMutation({
    mutationFn: (code: string) => applyPromoCode({ code }),
    onSuccess: (res) => {
      queryClient.setQueryData(cartKey, res.cart);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKey });
    }
  });

  const updateQuantity = useMutation({
    mutationFn: (input: { itemId: string; quantity: number }) =>
      updateCartItemQuantity({ itemId: input.itemId, quantity: input.quantity }),
    onSuccess: (res) => {
      queryClient.setQueryData(cartKey, res.cart);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: cartKey });
    }
  });

  return { cartQuery, addItem, removeItem, applyPromo, updateQuantity };
}

