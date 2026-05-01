import type { Money } from "@/entities/money";
import { formatPrice } from "@/lib/formatPrice";

export function Price({ money }: { money: Money }) {
  return <span>{formatPrice(money)}</span>;
}

