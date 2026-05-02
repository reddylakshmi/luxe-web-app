import { z } from "zod";

import { MoneySchema } from "./money";

export const InventoryStatusSchema = z.enum([
  "IN_STOCK",
  "LOW_STOCK",
  "BACKORDER",
  "OUT_OF_STOCK"
]);

export type InventoryStatus = z.infer<typeof InventoryStatusSchema>;

export const ProductImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive()
});

export type ProductImage = z.infer<typeof ProductImageSchema>;

export const PriceSchema = z.object({
  list: MoneySchema,
  sale: MoneySchema.nullable().default(null),
  effective: MoneySchema
});

export type Price = z.infer<typeof PriceSchema>;

export const ProductVariantSchema = z.object({
  id: z.string().min(1),
  sku: z.string().min(1),
  title: z.string().min(1),
  attributes: z
    .record(z.string(), z.string())
    .default({})
    .describe("Variant attributes like size/color/material."),
  price: PriceSchema,
  inventoryStatus: InventoryStatusSchema,
  availableQuantity: z.number().int().nonnegative().nullish().transform(v => v ?? undefined)
});

export type ProductVariant = z.infer<typeof ProductVariantSchema>;

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  brand: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  categoryIds: z.array(z.string().min(1)).default([]),
  images: z.array(ProductImageSchema).default([]),
  variants: z.array(ProductVariantSchema).min(1),
  defaultVariantId: z.string().min(1),
  tags: z.array(z.string().min(1)).default([]),
  updatedAt: z.string().datetime(),
  isBestSeller: z.boolean().default(false),
  rating: z.number().min(0).max(5).nullable().optional(),
  reviewCount: z.number().int().nonnegative().nullable().optional(),
  fitTypes: z.array(z.string()).default([]),
  details: z.array(z.string()).default([]),
  sizeFit: z.string().nullable().optional(),
  fabricCare: z.string().nullable().optional(),
  shippingReturns: z.string().nullable().optional(),
});

export type Product = z.infer<typeof ProductSchema>;

export const ProductListResponseSchema = z.object({
  items: z.array(ProductSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalItems: z.number().int().nonnegative()
});

export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;

