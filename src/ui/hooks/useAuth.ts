"use client";

import * as React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { gqlFetch } from "@/lib/gqlFetch";
import { GRAPHQL_ENDPOINT } from "@/config/env";
import { LOGIN_MUTATION, REGISTER_MUTATION } from "@/lib/gql/authOperations";
import { isTokenExpired, msUntilExpiry } from "@/lib/auth/jwt";

// ── Types ─────────────────────────────────────────────────────────────────────

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  tier: string;
  points: number;
  phone?: string;
  address?: {
    line1: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  orders?: Array<{
    id: string;
    date: string;
    status: string;
    totalCents: number;
    itemCount: number;
    items: string[];
  }>;
  createdAt: string;
};

type AuthPayload = {
  user: AuthUser | null;
  token: string | null;
  error: string | null;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  clearError: () => void;
  getToken: () => string | null;
};

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      getToken: () => {
        const { token } = get();
        if (!token || isTokenExpired(token)) return null;
        return token;
      },

      signIn: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const data = await gqlFetch<{ login: AuthPayload }>(
            GRAPHQL_ENDPOINT,
            LOGIN_MUTATION,
            { variables: { email, password }, cache: "no-store" }
          );
          const { user, token, error } = data.login;
          if (error || !user || !token) {
            set({ isLoading: false, error: error ?? "Sign in failed." });
          } else {
            set({ user, token, isLoading: false, error: null });
          }
        } catch {
          set({ isLoading: false, error: "Unable to connect. Please try again." });
        }
      },

      signOut: () => {
        set({ user: null, token: null, error: null });
      },

      register: async (firstName: string, lastName: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const data = await gqlFetch<{ register: AuthPayload }>(
            GRAPHQL_ENDPOINT,
            REGISTER_MUTATION,
            { variables: { input: { firstName, lastName, email, password } }, cache: "no-store" }
          );
          const { user, token, error } = data.register;
          if (error || !user || !token) {
            set({ isLoading: false, error: error ?? "Registration failed." });
          } else {
            set({ user, token, isLoading: false, error: null });
          }
        } catch {
          set({ isLoading: false, error: "Unable to connect. Please try again." });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "luxe-auth",
      // Only persist auth data — not loading/error/hydration flags
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);


// ── Hydration hook ────────────────────────────────────────────────────────────
// Zustand persist reads localStorage in a setTimeout(fn, 0) macrotask, so it
// finishes AFTER React effects. This hook uses the built-in persist API to
// reliably report when the store has loaded from localStorage.
// Returns false on the server and during the initial client render (both match),
// then flips to true once localStorage has been read — no hydration mismatch.

export function useAuthHydrated(): boolean {
  const [hydrated, setHydrated] = React.useState(
    () => (typeof window !== "undefined" ? useAuth.persist.hasHydrated() : false)
  );

  React.useEffect(() => {
    if (useAuth.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return useAuth.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}

// ── Session hook ──────────────────────────────────────────────────────────────
// Mount once in AppProviders. Sets a timer that auto signs-out when the JWT
// expires so the user is never left holding a stale session.

export function useAuthSession() {
  const token = useAuth((s) => s.token);
  const signOut = useAuth((s) => s.signOut);

  React.useEffect(() => {
    if (!token) return;
    const ms = msUntilExpiry(token);
    if (ms <= 0) {
      signOut();
      return;
    }
    const timer = setTimeout(signOut, ms);
    return () => clearTimeout(timer);
  }, [token, signOut]);
}
