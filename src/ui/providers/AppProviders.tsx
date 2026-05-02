"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { CartDrawer } from "@/ui/organisms/CartDrawer";
import { useAuth, useAuthSession } from "@/ui/hooks/useAuth";
import { isTokenExpired } from "@/lib/auth/jwt";

// Runs once on mount. Waits for Zustand persist to finish reading localStorage
// (which happens in a setTimeout macrotask), then clears any expired token.
// useAuthSession is also mounted here so the auto-signout timer is global.
function AuthInit() {
  useAuthSession();

  React.useEffect(() => {
    function clearIfExpired() {
      const { token } = useAuth.getState();
      if (token && isTokenExpired(token)) {
        useAuth.setState({ user: null, token: null });
      }
    }

    if (useAuth.persist.hasHydrated()) {
      clearIfExpired();
      return;
    }
    return useAuth.persist.onFinishHydration(clearIfExpired);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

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
      <AuthInit />
      {children}
      <CartDrawer />
    </QueryClientProvider>
  );
}
