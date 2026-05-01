import Link from "next/link";

import type { Product } from "@/entities/product";
import { ProductImage } from "../atoms/ProductImage";
import { Price } from "../atoms/Price";
import { QuickAddButton } from "../atoms/QuickAddButton";

export function ProductCard({ product }: { product: Product }) {
  const defaultVariant =
    product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0]!;
  const hero = product.images[0];
  const isAvailable = defaultVariant.inventoryStatus !== "OUT_OF_STOCK";
  const hasSale = defaultVariant.price.sale != null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-ash bg-warmWhite transition-colors duration-base ease-luxe hover:bg-goldMist">
      <Link href={`/products/${product.slug}` as any} prefetch className="block">
        <div className="overflow-hidden bg-ash">
          {hero ? (
            <ProductImage image={hero} priority={false} />
          ) : (
            <div className="aspect-[3/4] bg-ash" />
          )}
        </div>

        <div className="px-4 pb-3 pt-3">
          <h3 className="text-heading font-medium leading-snug">{product.title}</h3>
          <div className="mt-1 flex items-center gap-2 text-ui">
            {hasSale ? (
              <>
                <span className="font-medium text-red-600">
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
        </div>
      </Link>

      {/* Quick-add slides in on hover */}
      <div className="translate-y-full opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
        <QuickAddButton
          productId={product.id}
          variantId={defaultVariant.id}
          disabled={!isAvailable}
        />
      </div>
    </article>
  );
}
