"use client";

import { create } from "zustand";

type UiState = {
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  isSearchOpen: boolean;
  openSearchOverlay: () => void;
  closeSearchOverlay: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  isCartDrawerOpen: false,
  openCartDrawer: () => set({ isCartDrawerOpen: true }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),
  toggleCartDrawer: () => set((s) => ({ isCartDrawerOpen: !s.isCartDrawerOpen })),

  isSearchOpen: false,
  openSearchOverlay: () => set({ isSearchOpen: true }),
  closeSearchOverlay: () => set({ isSearchOpen: false }),
}));
