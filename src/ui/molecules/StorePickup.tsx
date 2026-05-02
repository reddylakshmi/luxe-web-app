"use client";

import * as React from "react";
import { getNearbyStores } from "@/adapters/commerce/CommerceApi";
import type { Store } from "@/entities/review";

type Props = {
  productId: string;
};

export function StorePickup({ productId }: Props) {
  const [zip, setZip] = React.useState("");
  const [inputValue, setInputValue] = React.useState("");
  const [stores, setStores] = React.useState<Store[] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!/^\d{5}$/.test(trimmed)) {
      setError("Please enter a valid 5-digit ZIP code.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await getNearbyStores(productId, trimmed);
      setStores(result);
      setZip(trimmed);
    } catch {
      setError("Unable to check store availability. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-ash bg-bone p-4">
      <div className="mb-3 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 22V12h6v10" />
        </svg>
        <span className="text-ui font-medium text-obsidian">In-Store Pickup</span>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter ZIP code"
          maxLength={5}
          className="flex-1 rounded-md border border-ash bg-warmWhite px-3 py-2 text-ui placeholder:text-slate/60 focus:border-obsidian focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-obsidian px-4 py-2 text-ui font-medium text-bone transition-opacity hover:opacity-80 disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check"}
        </button>
      </form>

      {error && <p className="mt-2 text-micro text-merlot">{error}</p>}

      {stores !== null && (
        <div className="mt-3 space-y-2">
          {stores.length === 0 ? (
            <p className="text-ui text-slate">No stores found near {zip}.</p>
          ) : (
            stores.map((store) => (
              <div key={store.id} className="flex items-start justify-between rounded-md bg-warmWhite p-3">
                <div>
                  <p className="text-ui font-medium text-obsidian">{store.name}</p>
                  <p className="text-micro text-slate">{store.address}, {store.city}, {store.state} {store.zip}</p>
                  <p className="text-micro text-slate">{store.phone} · {store.distance.toFixed(1)} mi away</p>
                </div>
                <div className="ml-4 shrink-0 text-right">
                  {store.inStock ? (
                    <>
                      <span className="text-micro font-semibold text-sage">In Stock</span>
                      <p className="text-micro text-slate">{store.quantity} left</p>
                    </>
                  ) : (
                    <span className="text-micro font-semibold text-merlot">Out of Stock</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
