import { describe, it, expect } from "vitest";

import {
  ReviewSchema,
  ReviewListResponseSchema,
  CustomerPhotoSchema,
  StoreSchema,
} from "@/entities/review";
import { makeReview, makeCustomerPhoto, makeStore } from "../helpers/factories";

// ── ReviewSchema ──────────────────────────────────────────────────────────────

describe("ReviewSchema", () => {
  it("parses a valid review", () => {
    const rev = ReviewSchema.parse(makeReview());
    expect(rev.rating).toBe(5);
    expect(rev.verifiedPurchase).toBe(true);
    expect(rev.photos).toEqual([]);
  });

  it("defaults photos to empty array when absent", () => {
    const { photos, ...rest } = makeReview();
    const rev = ReviewSchema.parse(rest);
    expect(rev.photos).toEqual([]);
  });

  it("rejects rating of 0 (must be 1–5)", () => {
    expect(() => ReviewSchema.parse({ ...makeReview(), rating: 0 })).toThrow();
  });

  it("rejects rating of 6", () => {
    expect(() => ReviewSchema.parse({ ...makeReview(), rating: 6 })).toThrow();
  });

  it("rejects negative helpfulCount", () => {
    expect(() => ReviewSchema.parse({ ...makeReview(), helpfulCount: -1 })).toThrow();
  });

  it("accepts helpfulCount of zero", () => {
    const rev = ReviewSchema.parse({ ...makeReview(), helpfulCount: 0 });
    expect(rev.helpfulCount).toBe(0);
  });

  it("accepts a review with photo URLs", () => {
    const rev = ReviewSchema.parse({
      ...makeReview(),
      photos: ["https://example.com/photo1.jpg"],
    });
    expect(rev.photos).toHaveLength(1);
  });
});

// ── ReviewListResponseSchema ──────────────────────────────────────────────────

describe("ReviewListResponseSchema", () => {
  it("parses a valid review list", () => {
    const res = ReviewListResponseSchema.parse({
      items: [makeReview(), makeReview()],
      page: 1,
      pageSize: 6,
      totalItems: 42,
    });
    expect(res.items).toHaveLength(2);
    expect(res.totalItems).toBe(42);
  });

  it("accepts an empty items array", () => {
    const res = ReviewListResponseSchema.parse({
      items: [],
      page: 1,
      pageSize: 6,
      totalItems: 0,
    });
    expect(res.items).toHaveLength(0);
  });

  it("rejects page < 1", () => {
    expect(() =>
      ReviewListResponseSchema.parse({ items: [], page: 0, pageSize: 6, totalItems: 0 })
    ).toThrow();
  });
});

// ── CustomerPhotoSchema ───────────────────────────────────────────────────────

describe("CustomerPhotoSchema", () => {
  it("parses a valid customer photo", () => {
    const photo = CustomerPhotoSchema.parse(makeCustomerPhoto());
    expect(photo.likes).toBeGreaterThanOrEqual(0);
  });

  it("caption is optional", () => {
    const { caption, ...rest } = makeCustomerPhoto();
    const photo = CustomerPhotoSchema.parse(rest);
    expect(photo.caption).toBeUndefined();
  });

  it("rejects negative likes", () => {
    expect(() => CustomerPhotoSchema.parse({ ...makeCustomerPhoto(), likes: -5 })).toThrow();
  });

  it("rejects missing imageUrl", () => {
    const { imageUrl, ...rest } = makeCustomerPhoto();
    expect(() => CustomerPhotoSchema.parse(rest)).toThrow();
  });
});

// ── StoreSchema ───────────────────────────────────────────────────────────────

describe("StoreSchema", () => {
  it("parses a valid store", () => {
    const store = StoreSchema.parse(makeStore());
    expect(store.inStock).toBe(true);
    expect(store.distance).toBeGreaterThanOrEqual(0);
  });

  it("parses an out-of-stock store with quantity 0", () => {
    const store = StoreSchema.parse({
      ...makeStore(),
      inStock: false,
      quantity: 0,
    });
    expect(store.inStock).toBe(false);
    expect(store.quantity).toBe(0);
  });

  it("accepts distance of 0 (store at current location)", () => {
    const store = StoreSchema.parse({ ...makeStore(), distance: 0 });
    expect(store.distance).toBe(0);
  });

  it("rejects negative distance", () => {
    expect(() => StoreSchema.parse({ ...makeStore(), distance: -1 })).toThrow();
  });

  it("rejects negative quantity", () => {
    expect(() => StoreSchema.parse({ ...makeStore(), quantity: -1 })).toThrow();
  });

  it("rejects missing required address fields", () => {
    const { zip, ...rest } = makeStore();
    expect(() => StoreSchema.parse(rest)).toThrow();
  });
});
