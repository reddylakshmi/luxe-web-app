"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { SearchOverlay } from "@/ui/organisms/SearchOverlay";
import { CartDrawer } from "@/ui/organisms/CartDrawer";

export function AppProviders({ children, nonce: _nonce }: { children: React.ReactNode; nonce?: string }) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 10_000, refetchOnWindowFocus: false },
        },
      })
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      <SearchOverlay />
      <CartDrawer />
    </QueryClientProvider>
  );
}
