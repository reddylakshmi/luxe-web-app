import { describe, it, expect } from "vitest";

import {
  ProductSchema,
  ProductVariantSchema,
  PriceSchema,
  ProductImageSchema,
  ProductListResponseSchema,
  InventoryStatusSchema,
} from "@/entities/product";
import { makeProduct, makeVariant, usd } from "../helpers/factories";

// ── InventoryStatusSchema ─────────────────────────────────────────────────────

describe("InventoryStatusSchema", () => {
  it.each(["IN_STOCK", "LOW_STOCK", "BACKORDER", "OUT_OF_STOCK"])(
    "accepts '%s'",
    (status) => expect(InventoryStatusSchema.parse(status)).toBe(status)
  );

  it("rejects unknown status values", () => {
    expect(() => InventoryStatusSchema.parse("DISCONTINUED")).toThrow();
  });
});

// ── PriceSchema ───────────────────────────────────────────────────────────────

describe("PriceSchema", () => {
  it("parses a full price object with sale", () => {
    const price = PriceSchema.parse({
      list: usd(10000),
      sale: usd(7500),
      effective: usd(7500),
    });
    expect(price.sale).toEqual(usd(7500));
    expect(price.effective).toEqual(usd(7500));
  });

  it("defaults sale to null when omitted", () => {
    const price = PriceSchema.parse({ list: usd(5000), effective: usd(5000) });
    expect(price.sale).toBeNull();
  });

  it("rejects when list is missing", () => {
    expect(() => PriceSchema.parse({ sale: null, effective: usd(5000) })).toThrow();
  });
});

// ── ProductImageSchema ────────────────────────────────────────────────────────

describe("ProductImageSchema", () => {
  it("parses a valid image", () => {
    const img = ProductImageSchema.parse({
      url: "https://cdn.example.com/img.jpg",
      alt: "A shirt",
      width: 600,
      height: 800,
    });
    expect(img.url).toBe("https://cdn.example.com/img.jpg");
  });

  it("rejects a non-URL string for url", () => {
    expect(() =>
      ProductImageSchema.parse({ url: "not-a-url", alt: "x", width: 600, height: 800 })
    ).toThrow();
  });

  it("rejects zero-dimension images", () => {
    expect(() =>
      ProductImageSchema.parse({ url: "https://x.com/img.jpg", alt: "x", width: 0, height: 800 })
    ).toThrow();
  });
});

// ── ProductVariantSchema ──────────────────────────────────────────────────────

describe("ProductVariantSchema", () => {
  it("parses a complete variant", () => {
    const v = ProductVariantSchema.parse({
      id: "v_1",
      sku: "SKU-1",
      title: "M / Black",
      attributes: { size: "M", color: "Black" },
      price: { list: usd(9900), sale: null, effective: usd(9900) },
      inventoryStatus: "IN_STOCK",
      availableQuantity: 10,
    });
    expect(v.inventoryStatus).toBe("IN_STOCK");
    expect(v.availableQuantity).toBe(10);
  });

  it("transforms null availableQuantity to undefined", () => {
    const v = ProductVariantSchema.parse({
      id: "v_1",
      sku: "SKU-1",
      title: "M",
      attributes: {},
      price: { list: usd(9900), sale: null, effective: usd(9900) },
      inventoryStatus: "IN_STOCK",
      availableQuantity: null,
    });
    expect(v.availableQuantity).toBeUndefined();
  });

  it("defaults attributes to an empty record", () => {
    const v = ProductVariantSchema.parse({
      id: "v_1",
      sku: "SKU-1",
      title: "One-size",
      price: { list: usd(9900), sale: null, effective: usd(9900) },
      inventoryStatus: "IN_STOCK",
    });
    expect(v.attributes).toEqual({});
  });
});

// ── ProductSchema ─────────────────────────────────────────────────────────────

describe("ProductSchema", () => {
  it("parses a minimal valid product (API response without new fields)", () => {
    const raw = {
      id: "p_1",
      slug: "shirt",
      title: "Classic Shirt",
      categoryIds: [],
      images: [],
      variants: [
        {
          id: "v_1",
          sku: "SKU-1",
          title: "Default",
          attributes: {},
          price: { list: usd(5000), sale: null, effective: usd(5000) },
          inventoryStatus: "IN_STOCK",
        },
      ],
      defaultVariantId: "v_1",
      tags: [],
      updatedAt: "2025-01-01T00:00:00.000Z",
    };
    const product = ProductSchema.parse(raw);
    // New fields should receive their defaults
    expect(product.isBestSeller).toBe(false);
    expect(product.fitTypes).toEqual([]);
    expect(product.details).toEqual([]);
    expect(product.rating).toBeUndefined();
    expect(product.reviewCount).toBeUndefined();
  });

  it("parses a product with all new fields", () => {
    const product = ProductSchema.parse({
      ...makeProduct(),
      isBestSeller: true,
      rating: 4.7,
      reviewCount: 312,
      fitTypes: ["Regular", "Petite"],
      details: ["100% cotton"],
      sizeFit: "True to size",
      fabricCare: "Machine wash cold",
      shippingReturns: "Free returns",
    });
    expect(product.isBestSeller).toBe(true);
    expect(product.rating).toBe(4.7);
    expect(product.fitTypes).toEqual(["Regular", "Petite"]);
  });

  it("rejects a product with no variants", () => {
    expect(() =>
      ProductSchema.parse({ ...makeProduct(), variants: [] })
    ).toThrow();
  });

  it("rejects a rating outside 0–5", () => {
    expect(() =>
      ProductSchema.parse({ ...makeProduct(), rating: 6 })
    ).toThrow();
  });

  it("rejects a negative reviewCount", () => {
    expect(() =>
      ProductSchema.parse({ ...makeProduct(), reviewCount: -1 })
    ).toThrow();
  });

  it("accepts optional fields being absent", () => {
    const { brand, description, ...rest } = makeProduct();
    expect(() => ProductSchema.parse(rest)).not.toThrow();
  });
});

// ── ProductListResponseSchema ─────────────────────────────────────────────────

describe("ProductListResponseSchema", () => {
  it("parses a valid list response", () => {
    const res = ProductListResponseSchema.parse({
      items: [makeProduct()],
      page: 1,
      pageSize: 24,
      totalItems: 100,
    });
    expect(res.items).toHaveLength(1);
    expect(res.totalItems).toBe(100);
  });

  it("rejects page less than 1", () => {
    expect(() =>
      ProductListResponseSchema.parse({
        items: [],
        page: 0,
        pageSize: 24,
        totalItems: 0,
      })
    ).toThrow();
  });
});
