"use client";

import * as React from "react";
import { getCustomerPhotos } from "@/adapters/commerce/CommerceApi";
import type { CustomerPhoto } from "@/entities/review";

type Props = {
  productId: string;
};

export function CustomerPhotosSection({ productId }: Props) {
  const [photos, setPhotos] = React.useState<CustomerPhoto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selected, setSelected] = React.useState<CustomerPhoto | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    getCustomerPhotos(productId).then((res) => {
      if (!cancelled) {
        setPhotos(res);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [productId]);

  React.useEffect(() => {
    if (!selected) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setSelected(null); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected]);

  if (!loading && photos.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-title font-medium text-obsidian">Customer Photos</h2>

      {loading && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse aspect-square rounded-lg bg-ash" />
          ))}
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {photos.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setSelected(photo)}
              className="group relative aspect-square overflow-hidden rounded-lg bg-ash transition-opacity hover:opacity-90"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.imageUrl}
                alt={photo.caption ?? `Photo by ${photo.userName}`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-obsidian/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100 p-2">
                <span className="text-micro text-bone truncate">{photo.userName}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm" />
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-xl bg-bone shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian/60 text-bone hover:bg-obsidian transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.imageUrl}
              alt={selected.caption ?? `Photo by ${selected.userName}`}
              className="w-full object-cover"
            />

            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-obsidian text-ui">{selected.userName}</span>
                {selected.likes > 0 && (
                  <span className="flex items-center gap-1 text-micro text-slate">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-merlot" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    {selected.likes}
                  </span>
                )}
              </div>
              {selected.caption && (
                <p className="mt-1 text-ui text-slate">{selected.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
