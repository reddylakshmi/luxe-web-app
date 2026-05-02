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

  return (
    <button
      onClick={handleClick}
      disabled={disabled || state === "adding"}
      aria-label="Quick add to bag"
      title={disabled ? "Out of stock" : "Quick add to bag"}
      className={[
        "flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-all duration-200",
        state === "done"
          ? "bg-sage text-bone scale-110"
          : state === "error"
          ? "bg-merlot text-bone"
          : "bg-bone text-obsidian hover:bg-obsidian hover:text-bone active:scale-90",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      ].join(" ")}
    >
      {state === "done" ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : state === "adding" ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      )}
    </button>
  );
}
