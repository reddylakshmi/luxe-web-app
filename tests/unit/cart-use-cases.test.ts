import { describe, expect, it } from "vitest";

import { sumLineItems, validateAddToCart } from "@/use-cases/cart";
import type { CartLineItem } from "@/entities/cart";
import type { Product } from "@/entities/product";

const usd = (amount: number) => ({ currency: "USD", amount });

const makeLineItem = (id: string, amount: number, qty = 1): CartLineItem => ({
  id,
  productId: "p_1",
  variantId: "v_1",
  sku: "SKU-1",
  title: "Test Item",
  quantity: qty,
  unitPrice: usd(amount),
  lineTotal: usd(amount * qty)
});

const makeProduct = (overrides: Partial<Product["variants"][0]> = {}): Product => ({
  id: "p_1",
  slug: "test-product",
  title: "Test Product",
  categoryIds: [],
  images: [],
  defaultVariantId: "v_1",
  tags: [],
  updatedAt: new Date().toISOString(),
  isBestSeller: false,
  fitTypes: [],
  details: [],
  variants: [
    {
      id: "v_1",
      sku: "SKU-1",
      title: "Default",
      attributes: {},
      price: {
        list: usd(10000),
        sale: null,
        effective: usd(10000)
      },
      inventoryStatus: "IN_STOCK",
      ...overrides
    }
  ]
});

describe("sumLineItems", () => {
  it("returns zero-amount USD for empty array", () => {
    expect(sumLineItems([])).toEqual({ currency: "USD", amount: 0 });
  });

  it("sums a single item", () => {
    expect(sumLineItems([makeLineItem("i_1", 5000)])).toEqual(usd(5000));
  });

  it("sums multiple items", () => {
    const items = [makeLineItem("i_1", 2000), makeLineItem("i_2", 3000), makeLineItem("i_3", 1000)];
    expect(sumLineItems(items)).toEqual(usd(6000));
  });

  it("respects quantity in lineTotal", () => {
    expect(sumLineItems([makeLineItem("i_1", 1000, 3)])).toEqual(usd(3000));
  });
});

describe("validateAddToCart", () => {
  it("accepts a valid in-stock item", () => {
    expect(validateAddToCart(makeProduct(), "v_1", 1)).toEqual({ valid: true });
  });

  it("rejects quantity less than 1", () => {
    const result = validateAddToCart(makeProduct(), "v_1", 0);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/quantity/i);
  });

  it("rejects unknown variantId", () => {
    const result = validateAddToCart(makeProduct(), "v_unknown", 1);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/variant/i);
  });

  it("rejects out-of-stock variant", () => {
    const product = makeProduct({ inventoryStatus: "OUT_OF_STOCK" });
    const result = validateAddToCart(product, "v_1", 1);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/stock/i);
  });

  it("rejects quantity exceeding available stock", () => {
    const product = makeProduct({ availableQuantity: 2 });
    const result = validateAddToCart(product, "v_1", 5);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/2/);
  });

  it("allows quantity equal to available stock", () => {
    const product = makeProduct({ availableQuantity: 3 });
    expect(validateAddToCart(product, "v_1", 3)).toEqual({ valid: true });
  });

  it("allows BACKORDER items", () => {
    const product = makeProduct({ inventoryStatus: "BACKORDER" });
    expect(validateAddToCart(product, "v_1", 1)).toEqual({ valid: true });
  });
});
