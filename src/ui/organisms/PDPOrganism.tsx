"use client";

import * as React from "react";

import type { Product, ProductVariant } from "@/entities/product";
import { useCart } from "@/ui/hooks/useCart";
import { useAuth } from "@/ui/hooks/useAuth";

import { Button } from "../atoms/Button";
import { Price } from "../atoms/Price";
import { ProductImage } from "../atoms/ProductImage";
import { ColorSwatch } from "../atoms/ColorSwatch";
import { StarRating } from "../atoms/StarRating";
import { SizeGuideModal } from "../molecules/SizeGuideModal";
import { StorePickup } from "../molecules/StorePickup";
import { ProductAccordion } from "../molecules/ProductAccordion";
import { ReviewSection } from "./ReviewSection";
import { CustomerPhotosSection } from "./CustomerPhotosSection";
import { ProductRecommendations } from "./ProductRecommendations";

// ── Variant-finding helper ────────────────────────────────────────────────────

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
  return exact ?? variants.find((v) => v.attributes[updatedKey] === updatedValue);
}

// ── Shipping message helper ───────────────────────────────────────────────────

function ShippingInfo({ tier }: { tier?: string }) {
  const isElite = tier === "elite";
  const isPlus = tier === "plus";

  if (isElite) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-3 text-ui">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
        <span className="text-amber-800 font-medium">Elite member — Free 2-day shipping on every order</span>
      </div>
    );
  }

  if (isPlus) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-slate/10 px-4 py-3 text-ui">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-obsidian shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <span>Plus member — <span className="font-medium">Free standard shipping</span> on orders over $50</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg bg-warmWhite px-4 py-3 text-ui text-slate">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
      <span>Free shipping on orders over <span className="font-medium text-obsidian">$75</span></span>
    </div>
  );
}

// ── Main PDP organism ─────────────────────────────────────────────────────────

export function PDPOrganism({ product }: { product: Product }) {
  const [selectedVariantId, setSelectedVariantId] = React.useState(product.defaultVariantId);
  const [imageIdx, setImageIdx] = React.useState(0);
  const [selectedFit, setSelectedFit] = React.useState<string>(product.fitTypes[0] ?? "");
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false);
  const { addItem } = useCart();
  const { user } = useAuth();

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]!;

  // Derive color swatches
  const colorSwatches = React.useMemo(() => {
    const seen = new Map<string, string>();
    for (const v of product.variants) {
      const color = v.attributes["color"];
      const hex = v.attributes["colorHex"];
      if (color && hex && !seen.has(color)) seen.set(color, hex);
    }
    return Array.from(seen.entries()).map(([color, colorHex]) => ({ color, colorHex }));
  }, [product.variants]);

  // Derive sizes (excluding color/colorHex keys)
  const sizes = React.useMemo(() => {
    const seen = new Set<string>();
    for (const v of product.variants) {
      const size = v.attributes["size"];
      if (size) seen.add(size);
    }
    return Array.from(seen);
  }, [product.variants]);

  const selectedColor = selectedVariant.attributes["color"] ?? "";
  const selectedSize = selectedVariant.attributes["size"] ?? "";

  const isOutOfStock = selectedVariant.inventoryStatus === "OUT_OF_STOCK";
  const isLowStock = selectedVariant.inventoryStatus === "LOW_STOCK";
  const hasSale = selectedVariant.price.sale != null;

  const discountPct = hasSale && selectedVariant.price.sale
    ? Math.round(
        ((selectedVariant.price.list.amount - selectedVariant.price.sale.amount) /
          selectedVariant.price.list.amount) * 100
      )
    : null;

  // Build accordion items from product metadata
  const accordionItems = React.useMemo(() => {
    const items = [];
    if (product.details.length > 0) {
      items.push({ title: "Details", content: product.details });
    }
    if (product.sizeFit) {
      items.push({ title: "Size & Fit", content: product.sizeFit });
    }
    if (product.fabricCare) {
      items.push({ title: "Fabric & Care", content: product.fabricCare });
    }
    if (product.shippingReturns) {
      items.push({ title: "Shipping & Returns", content: product.shippingReturns });
    }
    return items;
  }, [product]);

  function handleColorSelect(color: string) {
    const target = findClosestVariant(product.variants, selectedVariant.attributes, "color", color);
    if (target) {
      setSelectedVariantId(target.id);
      // Keep same image index or reset to 0
      setImageIdx(0);
    }
  }

  function handleSizeSelect(size: string) {
    const target = findClosestVariant(product.variants, selectedVariant.attributes, "size", size);
    if (target) setSelectedVariantId(target.id);
  }

  function isSizeUnavailable(size: string): boolean {
    const v = findClosestVariant(product.variants, selectedVariant.attributes, "size", size);
    return !v || v.inventoryStatus === "OUT_OF_STOCK";
  }

  return (
    <>
      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      <div className="grid grid-cols-1 gap-xl lg:grid-cols-[1fr_480px]">
        {/* ── Image gallery ── */}
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-xl bg-ash">
            {product.images[imageIdx] && (
              <ProductImage image={product.images[imageIdx]} priority />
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product details panel ── */}
        <div className="flex flex-col gap-5">
          {/* Brand */}
          {product.brand && (
            <p className="text-micro uppercase tracking-widest text-slate">{product.brand}</p>
          )}

          {/* Title + Best Seller */}
          <div className="flex items-start gap-3">
            <h1 className="text-title font-medium leading-tight">{product.title}</h1>
            {product.isBestSeller && (
              <span className="mt-1 shrink-0 rounded-sm bg-obsidian px-2 py-0.5 text-micro font-semibold uppercase tracking-widest text-bone">
                Best Seller
              </span>
            )}
          </div>

          {/* Rating */}
          {product.rating != null && product.reviewCount != null && product.reviewCount > 0 && (
            <div className="flex items-center gap-2">
              <StarRating rating={product.rating} count={product.reviewCount} size="md" />
              <span className="text-ui font-semibold text-obsidian">{product.rating.toFixed(1)}</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3">
            {hasSale ? (
              <>
                <span className="text-title font-semibold text-merlot">
                  <Price money={selectedVariant.price.effective} />
                </span>
                <span className="text-heading text-slate line-through">
                  <Price money={selectedVariant.price.list} />
                </span>
                {discountPct && (
                  <span className="rounded-sm bg-merlot/10 px-2 py-0.5 text-micro font-semibold text-merlot">
                    Save {discountPct}%
                  </span>
                )}
              </>
            ) : (
              <span className="text-title font-semibold">
                <Price money={selectedVariant.price.effective} />
              </span>
            )}
          </div>

          {isLowStock && (
            <p className="text-micro font-medium text-merlot">Only a few left in this style</p>
          )}

          {/* ── Color selection ── */}
          {colorSwatches.length > 0 && (
            <div>
              <p className="mb-2 text-micro uppercase tracking-widest text-slate">
                Color — <span className="font-semibold normal-case tracking-normal text-obsidian">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colorSwatches.map((sw) => (
                  <ColorSwatch
                    key={sw.color}
                    color={sw.color}
                    colorHex={sw.colorHex}
                    selected={selectedColor === sw.color}
                    onClick={() => handleColorSelect(sw.color)}
                    size="md"
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Fit type selection ── */}
          {product.fitTypes.length > 1 && (
            <div>
              <p className="mb-2 text-micro uppercase tracking-widest text-slate">
                Fit — <span className="font-semibold normal-case tracking-normal text-obsidian">{selectedFit}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.fitTypes.map((fit) => (
                  <button
                    key={fit}
                    onClick={() => setSelectedFit(fit)}
                    className={[
                      "rounded-md border px-4 py-2 text-ui transition-colors",
                      selectedFit === fit
                        ? "border-obsidian bg-obsidian text-bone"
                        : "border-ash bg-bone hover:border-obsidian text-obsidian",
                    ].join(" ")}
                  >
                    {fit}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Size selection ── */}
          {sizes.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-micro uppercase tracking-widest text-slate">
                  Size — <span className="font-semibold normal-case tracking-normal text-obsidian">{selectedSize}</span>
                </p>
                <button
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-micro text-slate underline hover:text-obsidian transition-colors"
                >
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const unavailable = isSizeUnavailable(size);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => !unavailable && handleSizeSelect(size)}
                      disabled={unavailable}
                      className={[
                        "relative h-10 min-w-[2.5rem] rounded-md border px-3 text-ui transition-colors",
                        isSelected
                          ? "border-obsidian bg-obsidian text-bone"
                          : "border-ash bg-bone hover:border-obsidian text-obsidian",
                        unavailable
                          ? "cursor-not-allowed opacity-40"
                          : "",
                      ].join(" ")}
                    >
                      {size}
                      {unavailable && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <span className="absolute h-px w-full rotate-45 bg-slate/60" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Add to bag ── */}
          <div className="flex flex-col gap-2 pt-1">
            <Button
              size="lg"
              className="w-full"
              disabled={isOutOfStock || addItem.isPending}
              onClick={() =>
                addItem.mutate({ productId: product.id, variantId: selectedVariant.id, quantity: 1 })
              }
            >
              {isOutOfStock ? "Out of Stock" : addItem.isPending ? "Adding…" : "Add to Bag"}
            </Button>
            {addItem.isSuccess && (
              <p className="text-center text-micro text-sage">Added to bag!</p>
            )}
            {addItem.isError && (
              <p className="text-center text-micro text-merlot">Could not add item. Please try again.</p>
            )}
          </div>

          {/* ── Shipping info ── */}
          <ShippingInfo tier={user?.tier} />

          {/* ── In-Store Pickup ── */}
          <StorePickup productId={product.id} />

          {/* ── Product description ── */}
          {product.description && (
            <p className="text-body text-slate leading-relaxed">{product.description}</p>
          )}

          {/* ── Accordion sections ── */}
          {accordionItems.length > 0 && (
            <ProductAccordion items={accordionItems} />
          )}
        </div>
      </div>

      {/* ── Below-fold sections ── */}
      <ProductRecommendations productId={product.id} />
      <CustomerPhotosSection productId={product.id} />
      <ReviewSection productId={product.id} rating={product.rating} reviewCount={product.reviewCount} />
    </>
  );
}
