"use client";

import * as React from "react";

import type { Product, ProductVariant } from "@/entities/product";
import { useCart } from "@/ui/hooks/useCart";

import { Button } from "../atoms/Button";
import { Price } from "../atoms/Price";
import { ProductImage } from "../atoms/ProductImage";

function findClosestVariant(
  variants: ProductVariant[],
  currentAttributes: Record<string, string>,
  updatedKey: string,
  updatedValue: string
): ProductVariant | undefined {
  const target = { ...currentAttributes, [updatedKey]: updatedValue };
  const exact = variants.find((v) =>
    Object.entries(target).every(([k, val]) => v.attributes[k] === val)
  );
  if (exact) return exact;
  return variants.find((v) => v.attributes[updatedKey] === updatedValue);
}

export function PDPOrganism({ product }: { product: Product }) {
  const [selectedVariantId, setSelectedVariantId] = React.useState(product.defaultVariantId);
  const [imageIdx, setImageIdx] = React.useState(0);
  const { addItem } = useCart();

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]!;

  const attributeKeys = Array.from(
    new Set(product.variants.flatMap((v) => Object.keys(v.attributes)))
  );

  const isOutOfStock = selectedVariant.inventoryStatus === "OUT_OF_STOCK";
  const isLowStock = selectedVariant.inventoryStatus === "LOW_STOCK";

  return (
    <div className="grid grid-cols-1 gap-xl lg:grid-cols-2">
      {/* Image gallery */}
      <div>
        <div className="overflow-hidden rounded-xl bg-ash">
          {product.images[imageIdx] ? (
            <ProductImage image={product.images[imageIdx]} priority />
          ) : (
            <div className="aspect-square bg-ash" />
          )}
        </div>
        {product.images.length > 1 && (
          <div className="mt-sm flex gap-sm overflow-x-auto pb-xs">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setImageIdx(i)}
                aria-label={`View image ${i + 1}`}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                  i === imageIdx ? "border-obsidian" : "border-ash hover:border-slate"
                }`}
              >
                {/* Use img here intentionally — thumbnail previews are decorative */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product details */}
      <div className="flex flex-col gap-md">
        {product.brand && (
          <p className="text-micro uppercase tracking-widest text-slate">{product.brand}</p>
        )}

        <h1 className="text-title font-medium">{product.title}</h1>

        <div className="text-heading font-medium">
          {selectedVariant.price.sale ? (
            <span className="flex items-baseline gap-sm">
              <span className="line-through text-slate">
                <Price money={selectedVariant.price.list} />
              </span>
              <span className="text-merlot">
                <Price money={selectedVariant.price.sale} />
              </span>
            </span>
          ) : (
            <Price money={selectedVariant.price.effective} />
          )}
        </div>

        {isLowStock && (
          <p className="text-micro font-medium text-merlot">Only a few left</p>
        )}

        {/* Variant attribute selectors */}
        {attributeKeys.map((key) => {
          const uniqueValues = Array.from(
            new Set(product.variants.map((v) => v.attributes[key]).filter((v): v is string => v != null))
          );
          return (
            <div key={key}>
              <p className="mb-sm text-micro uppercase tracking-widest text-slate">{key}</p>
              <div className="flex flex-wrap gap-sm">
                {uniqueValues.map((value) => {
                  const targetVariant = findClosestVariant(
                    product.variants,
                    selectedVariant.attributes,
                    key,
                    value
                  );
                  const isSelected = selectedVariant.attributes[key] === value;
                  const isUnavailable =
                    targetVariant?.inventoryStatus === "OUT_OF_STOCK";

                  return (
                    <button
                      key={value}
                      onClick={() => targetVariant && setSelectedVariantId(targetVariant.id)}
                      disabled={!targetVariant}
                      className={[
                        "h-10 min-w-[2.5rem] rounded-md border px-3 text-ui transition-colors",
                        isSelected
                          ? "border-obsidian bg-obsidian text-bone"
                          : "border-ash bg-bone hover:border-obsidian",
                        isUnavailable ? "opacity-40 line-through" : "",
                        "disabled:cursor-not-allowed disabled:opacity-40"
                      ].join(" ")}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {product.description && (
          <p className="text-body text-slate">{product.description}</p>
        )}

        <div className="mt-sm flex flex-col gap-sm">
          <Button
            size="lg"
            className="w-full"
            disabled={isOutOfStock || addItem.isPending}
            onClick={() =>
              addItem.mutate({
                productId: product.id,
                variantId: selectedVariant.id,
                quantity: 1
              })
            }
          >
            {isOutOfStock ? "Out of Stock" : addItem.isPending ? "Adding…" : "Add to Bag"}
          </Button>
          {addItem.isSuccess && (
            <p className="text-center text-micro text-sage">Added to bag!</p>
          )}
          {addItem.isError && (
            <p className="text-center text-micro text-merlot">
              Could not add item. Please try again.
            </p>
          )}
          <a
            href="/cart"
            className="block rounded-md border border-obsidian py-2 text-center text-ui hover:bg-ash transition-colors"
          >
            View Bag
          </a>
        </div>
      </div>
    </div>
  );
}
