"use client";

import * as React from "react";
import { getProductReviews } from "@/adapters/commerce/CommerceApi";
import type { Review, ReviewListResponse } from "@/entities/review";
import { StarRating } from "../atoms/StarRating";

type Props = {
  productId: string;
  rating?: number | null;
  reviewCount?: number | null;
};

const SORT_OPTIONS = [
  { value: "recent", label: "Most Recent" },
  { value: "helpful", label: "Most Helpful" },
  { value: "highest", label: "Highest Rated" },
  { value: "lowest", label: "Lowest Rated" },
];

const PAGE_SIZE = 6;

export function ReviewSection({ productId, rating, reviewCount }: Props) {
  const [data, setData] = React.useState<ReviewListResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [sortBy, setSortBy] = React.useState("recent");
  const [filterRating, setFilterRating] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProductReviews(productId, page, PAGE_SIZE, sortBy, filterRating).then((res) => {
      if (!cancelled) {
        setData(res);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [productId, page, sortBy, filterRating]);

  function handleSortChange(value: string) {
    setSortBy(value);
    setPage(1);
  }

  function handleFilterChange(value: number | undefined) {
    setFilterRating(value);
    setPage(1);
  }

  const totalPages = data ? Math.ceil(data.totalItems / PAGE_SIZE) : 1;

  return (
    <section className="mt-16">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-title font-medium text-obsidian">Customer Reviews</h2>
          {rating != null && reviewCount != null && reviewCount > 0 && (
            <div className="mt-1 flex items-center gap-3">
              <StarRating rating={rating} count={reviewCount} size="lg" />
              <span className="text-heading font-semibold text-obsidian">{rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Sort & Filter controls */}
        <div className="flex flex-wrap gap-2">
          {/* Star filter */}
          <div className="flex items-center gap-1">
            {[5, 4, 3, 2, 1].map((star) => (
              <button
                key={star}
                onClick={() => handleFilterChange(filterRating === star ? undefined : star)}
                className={[
                  "rounded-md border px-2.5 py-1 text-micro transition-colors",
                  filterRating === star
                    ? "border-obsidian bg-obsidian text-bone"
                    : "border-ash text-slate hover:border-obsidian hover:text-obsidian",
                ].join(" ")}
              >
                {star}★
              </button>
            ))}
            {filterRating && (
              <button
                onClick={() => handleFilterChange(undefined)}
                className="ml-1 text-micro text-slate underline hover:text-obsidian"
              >
                Clear
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="rounded-md border border-ash bg-bone px-3 py-1.5 text-ui text-obsidian focus:border-obsidian focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-lg border border-ash bg-warmWhite p-4">
              <div className="mb-2 h-4 w-1/3 rounded bg-ash" />
              <div className="mb-1 h-3 w-full rounded bg-ash" />
              <div className="h-3 w-3/4 rounded bg-ash" />
            </div>
          ))}
        </div>
      )}

      {!loading && data && data.items.length === 0 && (
        <div className="rounded-lg border border-ash bg-warmWhite p-8 text-center">
          <p className="text-heading font-medium text-obsidian">No reviews yet</p>
          <p className="mt-1 text-ui text-slate">Be the first to review this product.</p>
        </div>
      )}

      {!loading && data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.items.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-md border border-ash px-4 py-2 text-ui text-obsidian transition-colors hover:border-obsidian disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-ui text-slate">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-md border border-ash px-4 py-2 text-ui text-obsidian transition-colors hover:border-obsidian disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const date = new Date(review.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-ash bg-warmWhite p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <StarRating rating={review.rating} showCount={false} size="sm" />
          <p className="mt-1 font-medium text-obsidian text-ui">{review.title}</p>
        </div>
        {review.verifiedPurchase && (
          <span className="shrink-0 rounded-sm bg-sage/20 px-1.5 py-0.5 text-micro font-medium text-sage">
            Verified
          </span>
        )}
      </div>

      <p className="text-ui text-slate leading-relaxed">{review.body}</p>

      <div className="mt-auto flex items-center justify-between pt-2 text-micro text-slate">
        <span className="font-medium">{review.userName}</span>
        <span>{date}</span>
      </div>

      {review.helpfulCount > 0 && (
        <p className="text-micro text-slate">
          {review.helpfulCount} {review.helpfulCount === 1 ? "person" : "people"} found this helpful
        </p>
      )}
    </div>
  );
}
