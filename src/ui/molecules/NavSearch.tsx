"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { searchProducts } from "@/adapters/commerce/CommerceApi";
import { formatPrice } from "@/lib/formatPrice";
import type { Product } from "@/entities/product";

// ── Debounce ──────────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, ms: number): T {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// ── Category helpers ──────────────────────────────────────────────────────────

const CATEGORY_NAMES: Record<string, string> = {
  women: "Women",
  "women-tops": "Women's Tops",
  "women-bottoms": "Women's Bottoms",
  "women-dresses": "Women's Dresses",
  "women-outerwear": "Women's Outerwear",
  men: "Men",
  "men-tops": "Men's Tops",
  "men-bottoms": "Men's Bottoms",
  "men-outerwear": "Men's Outerwear",
  kids: "Kids",
  "kids-boys": "Kids Boys",
  "kids-girls": "Kids Girls",
  "kids-baby": "Kids Baby",
  "new-arrivals": "New Arrivals",
  sale: "Sale",
};

const SPECIAL_IDS = new Set(["new-arrivals", "sale"]);

function getPrimarySubcategory(categoryIds: string[]): string | null {
  // First: hyphenated non-special
  const hyphenated = categoryIds.find((id) => id.includes("-") && !SPECIAL_IDS.has(id));
  if (hyphenated) return hyphenated;
  // Fallback: first non-special
  const nonSpecial = categoryIds.find((id) => !SPECIAL_IDS.has(id));
  return nonSpecial ?? categoryIds[0] ?? null;
}

function deriveFacetChips(products: Product[]): Array<{ id: string; label: string }> {
  const seen = new Set<string>();
  const chips: Array<{ id: string; label: string }> = [];
  for (const p of products) {
    const id = getPrimarySubcategory(p.categoryIds);
    if (id && !seen.has(id)) {
      seen.add(id);
      chips.push({ id, label: CATEGORY_NAMES[id] ?? id });
    }
  }
  return chips;
}

// ── Static data ───────────────────────────────────────────────────────────────

const TRENDING = [
  { label: "New Arrivals", href: "/products?category=new-arrivals" },
  { label: "Women's Tops", href: "/products?category=women-tops" },
  { label: "Men's Essentials", href: "/products?category=men" },
  { label: "Kids Collection", href: "/products?category=kids" },
  { label: "Sale", href: "/products?category=sale" },
];

const QUICK_CATEGORIES = [
  { label: "Women", href: "/products?category=women" },
  { label: "Men", href: "/products?category=men" },
  { label: "Kids", href: "/products?category=kids" },
  { label: "New Arrivals", href: "/products?category=new-arrivals" },
  { label: "Sale", href: "/products?category=sale" },
];

// ── Icons ─────────────────────────────────────────────────────────────────────

function TrendingIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 text-slate"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-slate"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <circle cx="11" cy="11" r="6" />
      <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-slate"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

// ── NavSearch ─────────────────────────────────────────────────────────────────

export function NavSearch() {
  const [query, setQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const dq = useDebounce(query, 280);
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const itemRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);

  // Close on route change
  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close on outside click
  React.useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Escape handler
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setQuery("");
        setIsOpen(false);
        inputRef.current?.blur();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useQuery({
    queryKey: ["nav-search", dq],
    queryFn: () => searchProducts(dq, 1, 6),
    enabled: dq.trim().length >= 2,
    staleTime: 30_000,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setIsOpen(false);
    setQuery("");
    inputRef.current?.blur();
  }

  function close() {
    setIsOpen(false);
    setQuery("");
  }

  function viewAllResults() {
    if (!dq.trim()) return;
    router.push(`/search?q=${encodeURIComponent(dq.trim())}`);
    setIsOpen(false);
    setQuery("");
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    }
  }

  function handleItemKeyDown(e: React.KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = itemRefs.current[index + 1];
      if (next) {
        next.focus();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (index === 0) {
        inputRef.current?.focus();
      } else {
        itemRefs.current[index - 1]?.focus();
      }
    }
  }

  const showResults = dq.trim().length >= 2;
  const products = results.data?.items ?? [];
  const hasProducts = products.length > 0;
  const facetChips = hasProducts ? deriveFacetChips(products) : [];
  const totalItems = results.data?.totalItems ?? 0;

  // Build a flat list of focusable items for keyboard nav
  // (used only for product rows; trending/no-results links use native tab)
  let itemIndex = 0;

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={submit}>
        <label
          htmlFor="nav-search-input"
          className={`flex cursor-text items-center gap-2 rounded-full border bg-white shadow-sm px-3 py-1.5 transition-all duration-200 ${
            isOpen
              ? "w-64 border-obsidian shadow-md"
              : "w-52 border-obsidian/40 hover:border-obsidian/70"
          }`}
        >
          <SearchIcon />
          <input
            id="nav-search-input"
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search products…"
            className="min-w-0 flex-1 bg-transparent text-sm text-obsidian outline-none placeholder:text-slate/70"
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-autocomplete="list"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="shrink-0 text-slate hover:text-obsidian"
              aria-label="Clear search"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </label>
      </form>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-[calc(100vw-3rem)] sm:w-[420px] overflow-hidden rounded-2xl border border-ash bg-bone shadow-xl z-[200]"
          role="listbox"
        >
          {!showResults ? (
            /* Trending panel */
            <div className="p-4">
              <p className="mb-3 text-micro font-semibold uppercase tracking-widest text-slate">
                Trending
              </p>
              <div className="flex flex-col">
                {TRENDING.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href as any}
                    onClick={close}
                    className="flex items-center gap-2.5 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-ash"
                  >
                    <TrendingIcon />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : results.isFetching && !results.data ? (
            /* Skeleton rows */
            <div className="p-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 p-2.5">
                  <div className="h-14 w-14 animate-pulse rounded-lg bg-ash shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 animate-pulse rounded bg-ash w-3/4" />
                    <div className="h-3.5 animate-pulse rounded bg-ash w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : !hasProducts && results.data ? (
            /* No results */
            <div className="p-4">
              <p className="text-ui font-medium text-obsidian">
                No results for &ldquo;{dq}&rdquo;
              </p>
              <p className="mt-1 text-micro text-slate">
                Try checking your spelling or use more general terms.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href as any}
                    onClick={close}
                    className="rounded-full border border-ash px-3 py-1 text-xs text-slate hover:border-obsidian/40 hover:text-obsidian transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : hasProducts ? (
            /* Product results */
            <div>
              {/* Facet chips */}
              {facetChips.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-3 pt-3 pb-1">
                  <span className="text-micro font-semibold uppercase tracking-widest text-slate self-center mr-1">
                    Category
                  </span>
                  {facetChips.map((chip) => (
                    <Link
                      key={chip.id}
                      href={`/products?category=${chip.id}` as any}
                      onClick={close}
                      className="rounded-full border border-obsidian/20 bg-ash/60 px-2.5 py-0.5 text-xs hover:bg-obsidian hover:text-bone transition-colors"
                    >
                      {chip.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* Product rows */}
              <div className="p-2">
                {products.map((product) => {
                  const variant =
                    product.variants.find((v) => v.id === product.defaultVariantId) ??
                    product.variants[0]!;
                  const primaryCatId = getPrimarySubcategory(product.categoryIds);
                  const catLabel = primaryCatId ? (CATEGORY_NAMES[primaryCatId] ?? primaryCatId) : null;
                  const idx = itemIndex++;
                  return (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}` as any}
                      onClick={close}
                      ref={(el) => { itemRefs.current[idx] = el; }}
                      onKeyDown={(e) => handleItemKeyDown(e, idx)}
                      className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-ash focus:bg-ash focus:outline-none"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ash">
                        {product.images[0] ? (
                          <img
                            src={product.images[0].url}
                            alt={product.images[0].alt}
                            width={product.images[0].width}
                            height={product.images[0].height}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-ui font-medium text-obsidian">{product.title}</p>
                        <p className="text-micro text-slate">{formatPrice(variant.price.effective)}</p>
                        {catLabel && (
                          <span className="rounded-sm bg-ash px-1.5 py-0.5 text-[10px] text-slate mt-0.5 inline-block">
                            {catLabel}
                          </span>
                        )}
                      </div>
                      <ChevronRightIcon />
                    </Link>
                  );
                })}

                {totalItems > 6 && (
                  <button
                    onClick={viewAllResults}
                    className="mt-1 w-full rounded-xl py-2.5 text-center text-ui text-slate transition-colors hover:bg-ash hover:text-obsidian"
                  >
                    View all {totalItems} results →
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
