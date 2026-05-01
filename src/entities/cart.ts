import { z } from "zod";

import { MoneySchema } from "./money";

export const CartPromotionSchema = z.object({
  code: z.string().min(1),
  description: z.string().min(1).optional(),
  discountTotal: MoneySchema
});

export type CartPromotion = z.infer<typeof CartPromotionSchema>;

export const CartLineItemSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  variantId: z.string().min(1),
  sku: z.string().min(1),
  title: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: MoneySchema,
  lineTotal: MoneySchema,
  imageUrl: z.string().url().nullish().transform(v => v ?? undefined)
});

export type CartLineItem = z.infer<typeof CartLineItemSchema>;

export const CartTotalsSchema = z.object({
  subtotal: MoneySchema,
  discounts: MoneySchema,
  shipping: MoneySchema,
  tax: MoneySchema,
  total: MoneySchema
});

export type CartTotals = z.infer<typeof CartTotalsSchema>;

export const CartSchema = z.object({
  id: z.string().min(1),
  currency: z.string().length(3),
  items: z.array(CartLineItemSchema).default([]),
  promotions: z.array(CartPromotionSchema).default([]),
  totals: CartTotalsSchema,
  updatedAt: z.string().datetime()
});

export type Cart = z.infer<typeof CartSchema>;

export const CartMutationResponseSchema = z.object({
  cart: CartSchema
});

export type CartMutationResponse = z.infer<typeof CartMutationResponseSchema>;

