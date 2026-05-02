import Link from "next/link";

import type { Product } from "@/entities/product";
import { ProductImage } from "../atoms/ProductImage";
import { Price } from "../atoms/Price";
import { QuickAddButton } from "../atoms/QuickAddButton";
import { ColorSwatch } from "../atoms/ColorSwatch";
import { StarRating } from "../atoms/StarRating";

export function ProductCard({ product }: { product: Product }) {
  const defaultVariant =
    product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0]!;
  const hero = product.images[0];
  const isAvailable = defaultVariant.inventoryStatus !== "OUT_OF_STOCK";
  const hasSale = defaultVariant.price.sale != null;

  // Derive unique color swatches from variants
  const colorSwatches = deriveColorSwatches(product);

  const discountPct =
    hasSale && defaultVariant.price.sale
      ? Math.round(
          ((defaultVariant.price.list.amount - defaultVariant.price.sale.amount) /
            defaultVariant.price.list.amount) *
            100
        )
      : null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-ash bg-warmWhite transition-colors duration-base ease-luxe hover:bg-goldMist">
      {/* Image */}
      <Link href={`/products/${product.slug}` as any} prefetch className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-ash">
          {hero && <ProductImage image={hero} priority={false} />}

          {/* Sale badge — top-right */}
          {hasSale && discountPct && (
            <span className="absolute right-2 top-2 rounded-sm bg-merlot px-2 py-0.5 text-micro font-semibold text-bone">
              -{discountPct}%
            </span>
          )}

          {/* Bottom row: Best Seller badge (left) + Quick-add (right) */}
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between">
            {product.isBestSeller ? (
              <span className="rounded-sm bg-obsidian/90 px-2 py-0.5 text-micro font-semibold uppercase tracking-widest text-bone backdrop-blur-sm">
                Best Seller
              </span>
            ) : (
              <span />
            )}
            <div className="translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
              <QuickAddButton
                productId={product.id}
                variantId={defaultVariant.id}
                disabled={!isAvailable}
              />
            </div>
          </div>
        </div>

        <div className="px-4 pb-3 pt-3">
          <h3 className="line-clamp-2 text-heading font-medium leading-snug">{product.title}</h3>

          {/* Rating */}
          {product.rating != null && product.reviewCount != null && product.reviewCount > 0 && (
            <div className="mt-1">
              <StarRating rating={product.rating} count={product.reviewCount} size="sm" />
            </div>
          )}

          {/* Price */}
          <div className="mt-1.5 flex items-center gap-2 text-ui">
            {hasSale ? (
              <>
                <span className="font-medium text-merlot">
                  <Price money={defaultVariant.price.effective} />
                </span>
                <span className="text-slate line-through">
                  <Price money={defaultVariant.price.list} />
                </span>
              </>
            ) : (
              <span className="text-slate">
                <Price money={defaultVariant.price.effective} />
              </span>
            )}
          </div>

          {/* Color swatches */}
          {colorSwatches.length > 1 && (
            <div className="mt-2 flex items-center gap-1.5">
              {colorSwatches.slice(0, 6).map((sw) => (
                <ColorSwatch key={sw.color} color={sw.color} colorHex={sw.colorHex} size="sm" />
              ))}
              {colorSwatches.length > 6 && (
                <span className="text-micro text-slate">+{colorSwatches.length - 6}</span>
              )}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}

type ColorSwatchData = { color: string; colorHex: string };

function deriveColorSwatches(product: Product): ColorSwatchData[] {
  const seen = new Map<string, string>();
  for (const variant of product.variants) {
    const color = variant.attributes["color"];
    const hex = variant.attributes["colorHex"];
    if (color && hex && !seen.has(color)) {
      seen.set(color, hex);
    }
  }
  return Array.from(seen.entries()).map(([color, colorHex]) => ({ color, colorHex }));
}
