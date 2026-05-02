"use client";

import * as React from "react";
import Link from "next/link";
import {
  getWearItWith,
  getCustomersAlsoLiked,
  getCustomersAlsoPurchased,
} from "@/adapters/commerce/CommerceApi";
import type { Product } from "@/entities/product";
import { ProductImage } from "../atoms/ProductImage";
import { Price } from "../atoms/Price";
import { StarRating } from "../atoms/StarRating";

type Props = {
  productId: string;
};

type RecommendationType = "wearWith" | "alsoLiked" | "alsoPurchased";

const SECTION_META: Record<RecommendationType, { title: string; subtitle: string }> = {
  wearWith: {
    title: "Wear It With",
    subtitle: "Complete the look",
  },
  alsoLiked: {
    title: "Customers Also Liked",
    subtitle: "Based on similar tastes",
  },
  alsoPurchased: {
    title: "Customers Also Purchased",
    subtitle: "Frequently bought together",
  },
};

export function ProductRecommendations({ productId }: Props) {
  const [data, setData] = React.useState<Record<RecommendationType, Product[]>>({
    wearWith: [],
    alsoLiked: [],
    alsoPurchased: [],
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      getWearItWith(productId),
      getCustomersAlsoLiked(productId),
      getCustomersAlsoPurchased(productId),
    ]).then(([wearWith, alsoLiked, alsoPurchased]) => {
      if (!cancelled) {
        setData({ wearWith, alsoLiked, alsoPurchased });
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [productId]);

  if (!loading && Object.values(data).every((arr) => arr.length === 0)) return null;

  return (
    <div className="mt-16 space-y-12">
      {(["wearWith", "alsoLiked", "alsoPurchased"] as RecommendationType[]).map((type) => {
        const products = data[type];
        if (!loading && products.length === 0) return null;

        const { title, subtitle } = SECTION_META[type];

        return (
          <section key={type}>
            <div className="mb-4">
              <h2 className="text-title font-medium text-obsidian">{title}</h2>
              <p className="text-ui text-slate">{subtitle}</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] rounded-lg bg-ash" />
                    <div className="mt-2 h-4 w-3/4 rounded bg-ash" />
                    <div className="mt-1 h-3 w-1/2 rounded bg-ash" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {products.slice(0, 4).map((product) => (
                  <RecommendationCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function RecommendationCard({ product }: { product: Product }) {
  const defaultVariant =
    product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0]!;
  const hero = product.images[0];
  const hasSale = defaultVariant.price.sale != null;

  return (
    <Link
      href={`/products/${product.slug}` as any}
      className="group block"
    >
      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-ash">
        {hero && <ProductImage image={hero} priority={false} />}
        {product.isBestSeller && (
          <span className="absolute left-2 top-2 rounded-sm bg-obsidian px-1.5 py-0.5 text-micro font-semibold uppercase tracking-widest text-bone">
            Best Seller
          </span>
        )}
      </div>

      <div className="mt-2">
        <p className="line-clamp-2 text-ui font-medium text-obsidian group-hover:text-slate transition-colors">
          {product.title}
        </p>

        {product.rating != null && product.reviewCount != null && product.reviewCount > 0 && (
          <div className="mt-0.5">
            <StarRating rating={product.rating} count={product.reviewCount} size="sm" />
          </div>
        )}

        <div className="mt-1 flex items-center gap-1.5 text-ui">
          {hasSale ? (
            <>
              <span className="font-medium text-merlot">
                <Price money={defaultVariant.price.effective} />
              </span>
              <span className="text-slate line-through text-micro">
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
  );
}
