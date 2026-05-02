import { z } from "zod";

export const ReviewSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  userName: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1),
  body: z.string().min(1),
  date: z.string().min(1),
  helpfulCount: z.number().int().nonnegative(),
  verifiedPurchase: z.boolean(),
  photos: z.array(z.string()).default([]),
});

export type Review = z.infer<typeof ReviewSchema>;

export const ReviewListResponseSchema = z.object({
  items: z.array(ReviewSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalItems: z.number().int().nonnegative(),
});

export type ReviewListResponse = z.infer<typeof ReviewListResponseSchema>;

export const CustomerPhotoSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  imageUrl: z.string().min(1),
  userName: z.string().min(1),
  caption: z.string().optional(),
  likes: z.number().int().nonnegative(),
  date: z.string().min(1),
});

export type CustomerPhoto = z.infer<typeof CustomerPhotoSchema>;

export const StoreSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  phone: z.string().min(1),
  distance: z.number().nonnegative(),
  inStock: z.boolean(),
  quantity: z.number().int().nonnegative(),
});

export type Store = z.infer<typeof StoreSchema>;
