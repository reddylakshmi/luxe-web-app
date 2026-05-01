import type { Money } from "@/entities/money";

export function formatPrice(m: Money): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: m.currency
  }).format(m.amount / 100);
}

