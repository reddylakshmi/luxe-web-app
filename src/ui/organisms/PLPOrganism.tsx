"use client";

import * as React from "react";

import { ErrorBoundary } from "./ErrorBoundary";

export function PLPOrganism({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      name="PLPOrganism"
      fallback={
        <section className="rounded-lg border border-ash bg-warmWhite p-lg">
          <h2 className="text-ui font-medium">We’re refreshing this section</h2>
          <p className="mt-xs text-ui text-slate">
            Browse featured collections while we reload the product grid.
          </p>
          <div className="mt-md rounded-md bg-goldMist p-md text-ui">Featured: Spring essentials</div>
        </section>
      }
    >
      {children}
    </ErrorBoundary>
  );
}
