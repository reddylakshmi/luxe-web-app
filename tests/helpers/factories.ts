/**
 * Centralised test data factories.
 * Every factory accepts partial overrides so tests only specify what matters.
 */

import type { Product, ProductVariant, Price } from "@/entities/product";
import type { Cart, CartLineItem, CartTotals } from "@/entities/cart";
import type { Review, CustomerPhoto, Store } from "@/entities/review";

// ── Money ─────────────────────────────────────────────────────────────────────

export const usd = (amount: number) => ({ currency: "USD", amount });

export function makePrice(list: number, sale: number | null = null): Price {
  return {
    list: usd(list),
    sale: sale != null ? usd(sale) : null,
    effective: usd(sale ?? list),
  };
}

// ── Product ───────────────────────────────────────────────────────────────────

let variantCounter = 0;

export function makeVariant(overrides: Partial<ProductVariant> = {}): ProductVariant {
  const id = `v_${++variantCounter}`;
  return {
    id,
    sku: `SKU-${id}`,
    title: "S / Black",
    attributes: { size: "S", color: "Black", colorHex: "#1A1A1A" },
    price: makePrice(9900),
    inventoryStatus: "IN_STOCK",
    ...overrides,
  };
}

let productCounter = 0;

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const id = `p_${++productCounter}`;
  const variantId = `${id}_v1`;
  return {
    id,
    slug: `product-${id}`,
    title: "Essential Tee",
    brand: "Luxe",
    description: "A timeless essential.",
    categoryIds: ["women", "women-tops"],
    images: [
      { url: "https://images.unsplash.com/photo-test?w=600", alt: "Essential Tee", width: 600, height: 800 },
    ],
    variants: [
      {
        id: variantId,
        sku: `SKU-${variantId}`,
        title: "S / Black",
        attributes: { size: "S", color: "Black", colorHex: "#1A1A1A" },
        price: makePrice(9900),
        inventoryStatus: "IN_STOCK",
      },
    ],
    defaultVariantId: variantId,
    tags: [],
    updatedAt: "2025-01-01T00:00:00.000Z",
    isBestSeller: false,
    rating: 4.3,
    reviewCount: 120,
    fitTypes: ["Regular"],
    details: ["100% cotton", "Machine wash cold"],
    sizeFit: "True to size",
    fabricCare: "Machine wash cold, tumble dry low",
    shippingReturns: "Free returns within 30 days",
    ...overrides,
  };
}

export function makeMultiVariantProduct(): Product {
  const id = `p_multi_${++productCounter}`;
  return {
    id,
    slug: `multi-product-${id}`,
    title: "Classic Shirt",
    brand: "Luxe",
    categoryIds: ["women", "women-tops"],
    images: [
      { url: "https://images.unsplash.com/photo-test?w=600", alt: "Classic Shirt", width: 600, height: 800 },
    ],
    variants: [
      { id: `${id}_v1`, sku: `SKU-${id}-1`, title: "S / Black", attributes: { size: "S", color: "Black", colorHex: "#1A1A1A" }, price: makePrice(9900), inventoryStatus: "IN_STOCK" },
      { id: `${id}_v2`, sku: `SKU-${id}-2`, title: "M / Black", attributes: { size: "M", color: "Black", colorHex: "#1A1A1A" }, price: makePrice(9900), inventoryStatus: "IN_STOCK" },
      { id: `${id}_v3`, sku: `SKU-${id}-3`, title: "L / Black", attributes: { size: "L", color: "Black", colorHex: "#1A1A1A" }, price: makePrice(9900), inventoryStatus: "OUT_OF_STOCK" },
      { id: `${id}_v4`, sku: `SKU-${id}-4`, title: "S / White", attributes: { size: "S", color: "White", colorHex: "#FFFFFF" }, price: makePrice(9900), inventoryStatus: "IN_STOCK" },
      { id: `${id}_v5`, sku: `SKU-${id}-5`, title: "M / White", attributes: { size: "M", color: "White", colorHex: "#FFFFFF" }, price: makePrice(9900), inventoryStatus: "IN_STOCK" },
    ],
    defaultVariantId: `${id}_v1`,
    tags: [],
    updatedAt: "2025-01-01T00:00:00.000Z",
    isBestSeller: true,
    rating: 4.7,
    reviewCount: 312,
    fitTypes: ["Regular", "Petite", "Tall"],
    details: ["100% cotton", "Relaxed fit"],
    sizeFit: "Fits true to size",
    fabricCare: "Machine wash cold",
    shippingReturns: "Free returns within 30 days",
  };
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export function makeCartTotals(total = 0): CartTotals {
  return {
    subtotal: usd(total),
    discounts: usd(0),
    shipping: usd(0),
    tax: usd(0),
    total: usd(total),
  };
}

export function makeLineItem(overrides: Partial<CartLineItem> = {}): CartLineItem {
  return {
    id: `item_${Date.now()}`,
    productId: "p_1",
    variantId: "v_1",
    sku: "SKU-1",
    title: "Test Item",
    quantity: 1,
    unitPrice: usd(9900),
    lineTotal: usd(9900),
    ...overrides,
  };
}

export function makeCart(overrides: Partial<Cart> = {}): Cart {
  const items = overrides.items ?? [];
  const total = items.reduce((s, i) => s + i.lineTotal.amount, 0);
  return {
    id: "cart_test",
    currency: "USD",
    items,
    promotions: [],
    totals: makeCartTotals(total),
    updatedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  };
}

// ── Review ────────────────────────────────────────────────────────────────────

let reviewCounter = 0;

export function makeReview(overrides: Partial<Review> = {}): Review {
  const id = `rev_${++reviewCounter}`;
  return {
    id,
    productId: "p_1",
    userName: "Jane D.",
    rating: 5,
    title: "Love it!",
    body: "Perfect fit and great quality. Will buy again.",
    date: "2025-03-15T00:00:00.000Z",
    helpfulCount: 8,
    verifiedPurchase: true,
    photos: [],
    ...overrides,
  };
}

export function makeCustomerPhoto(overrides: Partial<CustomerPhoto> = {}): CustomerPhoto {
  return {
    id: `photo_${Date.now()}`,
    productId: "p_1",
    imageUrl: "https://images.unsplash.com/photo-test?w=400",
    userName: "Style_Maven",
    caption: "Styled for brunch",
    likes: 14,
    date: "2025-02-10T00:00:00.000Z",
    ...overrides,
  };
}

export function makeStore(overrides: Partial<Store> = {}): Store {
  return {
    id: "store_1",
    name: "Luxe San Francisco",
    address: "340 Post St",
    city: "San Francisco",
    state: "CA",
    zip: "94108",
    phone: "(415) 555-0101",
    distance: 1.2,
    inStock: true,
    quantity: 5,
    ...overrides,
  };
}

// ── JWT helpers ───────────────────────────────────────────────────────────────

export function makeJwt(claims: Record<string, unknown>): string {
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = toBase64Url(JSON.stringify(claims));
  return `${header}.${payload}.fakesignature`;
}

function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function makeValidJwt(secondsFromNow = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + secondsFromNow;
  return makeJwt({
    sub: "user_1",
    email: "test@example.com",
    given_name: "Jane",
    family_name: "Doe",
    name: "Jane Doe",
    iss: "luxe-auth",
    aud: "luxe-frontend",
    iat: Math.floor(Date.now() / 1000) - 60,
    exp,
  });
}

export function makeExpiredJwt(): string {
  return makeJwt({
    sub: "user_1",
    exp: Math.floor(Date.now() / 1000) - 60,
    iat: Math.floor(Date.now() / 1000) - 3660,
  });
}
