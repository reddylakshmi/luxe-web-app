"use client";

import * as React from "react";
import { useCart } from "@/ui/hooks/useCart";

type Props = {
  productId: string;
  variantId: string;
  disabled?: boolean;
};

export function QuickAddButton({ productId, variantId, disabled }: Props) {
  const { addItem } = useCart();
  const [state, setState] = React.useState<"idle" | "adding" | "done" | "error">("idle");

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (state !== "idle" || disabled) return;

    setState("adding");
    try {
      await addItem.mutateAsync({ productId, variantId, quantity: 1 });
      setState("done");
      setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2000);
    }
  }

  const label =
    state === "adding" ? "Adding…" :
    state === "done"   ? "Added!" :
    state === "error"  ? "Error" :
    "Quick Add";

  return (
    <button
      onClick={handleClick}
      disabled={disabled || state === "adding"}
      aria-label="Quick add to bag"
      className={`w-full rounded-b-lg py-2 text-micro font-medium tracking-wide transition-all duration-200 ${
        state === "done"
          ? "bg-obsidian text-bone"
          : state === "error"
          ? "bg-red-600 text-white"
          : "bg-obsidian/90 text-bone hover:bg-obsidian active:scale-95"
      } disabled:opacity-60`}
    >
      {label}
    </button>
  );
}
