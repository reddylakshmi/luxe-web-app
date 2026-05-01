"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useUiStore } from "@/ui/hooks/useUiStore";
import { searchProducts } from "@/adapters/commerce/CommerceApi";
import { formatPrice } from "@/lib/formatPrice";

function useDebounce<T>(value: T, ms: number): T {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const POPULAR = ["Women's Tops", "Men's Jeans", "Kids Dresses", "Sale", "New Arrivals"];

export function SearchOverlay() {
  const { isSearchOpen, closeSearchOverlay } = useUiStore();
  const [query, setQuery] = React.useState("");
  const dq = useDebounce(query, 280);
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Focus input when overlay opens
  React.useEffect(() => {
    if (isSearchOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Close on Escape
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeSearchOverlay(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSearchOverlay]);

  const results = useQuery({
    queryKey: ["search-overlay", dq],
    queryFn: () => searchProducts(dq, 1, 6),
    enabled: dq.trim().length >= 2,
    staleTime: 30_000,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    closeSearchOverlay();
  }

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-obsidian/40 px-4 pt-20 backdrop-blur-sm"
      onClick={closeSearchOverlay}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-bone shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-ash px-5 py-4">
          <svg className="h-5 w-5 shrink-0 text-slate" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <circle cx="11" cy="11" r="6" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="flex-1 bg-transparent text-body outline-none placeholder:text-slate"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="text-slate hover:text-obsidian" aria-label="Clear">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          <button type="button" onClick={closeSearchOverlay} className="ml-1 text-slate hover:text-obsidian" aria-label="Close search">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </form>

        {/* Results / suggestions */}
        <div className="max-h-[28rem] overflow-y-auto">
          {dq.trim().length >= 2 ? (
            <div className="p-3">
              {results.isLoading && (
                <p className="px-3 py-4 text-ui text-slate">Searching…</p>
              )}
              {results.data?.totalItems === 0 && !results.isLoading && (
                <p className="px-3 py-4 text-ui text-slate">No results for &ldquo;{dq}&rdquo;</p>
              )}
              {results.data?.items.map((product) => {
                const variant = product.variants.find((v) => v.id === product.defaultVariantId) ?? product.variants[0]!;
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={closeSearchOverlay}
                    className="flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-ash"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ash">
                      {product.images[0] && (
                        <img src={product.images[0].url} alt={product.title} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-ui font-medium">{product.title}</p>
                      <p className="text-micro text-slate">{formatPrice(variant.price.effective)}</p>
                    </div>
                  </Link>
                );
              })}
              {(results.data?.totalItems ?? 0) > 6 && (
                <button
                  onClick={() => { router.push(`/search?q=${encodeURIComponent(dq)}`); closeSearchOverlay(); }}
                  className="mt-1 w-full rounded-xl py-3 text-center text-ui text-slate underline hover:text-obsidian"
                >
                  View all {results.data?.totalItems} results →
                </button>
              )}
            </div>
          ) : (
            <div className="p-6">
              <p className="mb-3 text-micro font-semibold uppercase tracking-widest text-slate">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-ash px-4 py-1.5 text-ui transition-colors hover:bg-ash"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
