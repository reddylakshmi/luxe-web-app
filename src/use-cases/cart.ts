import type { CartLineItem } from "@/entities/cart";
import type { Money } from "@/entities/money";
import type { Product } from "@/entities/product";

export function sumLineItems(items: CartLineItem[]): Money {
  if (items.length === 0) return { currency: "USD", amount: 0 };
  const currency = items[0]!.unitPrice.currency;
  const amount = items.reduce((sum, item) => sum + item.lineTotal.amount, 0);
  return { currency, amount };
}

export function validateAddToCart(
  product: Product,
  variantId: string,
  quantity: number
): { valid: boolean; error?: string } {
  if (quantity < 1) return { valid: false, error: "Quantity must be at least 1" };
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return { valid: false, error: "Variant not found" };
  if (variant.inventoryStatus === "OUT_OF_STOCK") return { valid: false, error: "Out of stock" };
  if (variant.availableQuantity !== undefined && quantity > variant.availableQuantity) {
    return { valid: false, error: `Only ${variant.availableQuantity} available` };
  }
  return { valid: true };
}
