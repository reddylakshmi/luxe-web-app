import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ProductCard } from "@/ui/molecules/ProductCard";
import { makeProduct, makeVariant, makePrice } from "../helpers/factories";

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock("next/link", () => ({
  default: React.forwardRef(
    ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }, ref: React.Ref<HTMLAnchorElement>) => (
      <a ref={ref} href={href} className={className}>{children}</a>
    )
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
  ),
}));

vi.mock("@/ui/atoms/QuickAddButton", () => ({
  QuickAddButton: ({ disabled }: { disabled: boolean }) => (
    <button aria-label="Quick add to bag" disabled={disabled}>Add</button>
  ),
}));

function renderCard(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("ProductCard", () => {
  it("renders the product title", () => {
    renderCard(<ProductCard product={makeProduct({ title: "Silk Midi Dress" })} />);
    expect(screen.getByText("Silk Midi Dress")).toBeInTheDocument();
  });

  it("links to the correct product slug URL", () => {
    const p = makeProduct({ slug: "silk-midi-dress" });
    renderCard(<ProductCard product={p} />);
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/products/silk-midi-dress");
  });

  it("renders the effective price", () => {
    renderCard(<ProductCard product={makeProduct()} />);
    // $99.00 — makeProduct default price is usd(9900)
    expect(screen.getByText(/\$99/)).toBeInTheDocument();
  });

  it("renders sale price and strikethrough list price when on sale", () => {
    const variant = makeVariant({ price: makePrice(12000, 8000) });
    const p = makeProduct({
      variants: [variant],
      defaultVariantId: variant.id,
    });
    renderCard(<ProductCard product={p} />);
    // Sale price and list price should both appear
    expect(screen.getByText(/\$80/)).toBeInTheDocument();
    expect(screen.getByText(/\$120/)).toBeInTheDocument();
  });

  it("shows the discount percentage badge for sale items", () => {
    const variant = makeVariant({ price: makePrice(10000, 7500) });
    const p = makeProduct({ variants: [variant], defaultVariantId: variant.id });
    renderCard(<ProductCard product={p} />);
    // 25% off
    expect(screen.getByText("-25%")).toBeInTheDocument();
  });

  it("shows 'Best Seller' badge for best seller products", () => {
    renderCard(<ProductCard product={makeProduct({ isBestSeller: true })} />);
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
  });

  it("does not show 'Best Seller' badge for non-best-sellers", () => {
    renderCard(<ProductCard product={makeProduct({ isBestSeller: false })} />);
    expect(screen.queryByText("Best Seller")).not.toBeInTheDocument();
  });

  it("renders star rating when rating and reviewCount are present", () => {
    renderCard(<ProductCard product={makeProduct({ rating: 4.5, reviewCount: 88 })} />);
    expect(screen.getByText("(88)")).toBeInTheDocument();
  });

  it("omits star rating when reviewCount is 0", () => {
    renderCard(<ProductCard product={makeProduct({ rating: 4.5, reviewCount: 0 })} />);
    expect(screen.queryByText("(0)")).not.toBeInTheDocument();
  });

  it("renders color swatches when variants have multiple colors", () => {
    const p = makeProduct({
      variants: [
        makeVariant({ attributes: { color: "Black", colorHex: "#000" } }),
        makeVariant({ attributes: { color: "White", colorHex: "#FFF" } }),
        makeVariant({ attributes: { color: "Navy", colorHex: "#1B2A4A" } }),
      ],
      defaultVariantId: undefined as unknown as string,
    });
    p.defaultVariantId = p.variants[0]!.id;
    renderCard(<ProductCard product={p} />);
    expect(screen.getByRole("button", { name: "Black" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "White" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Navy" })).toBeInTheDocument();
  });

  it("does not render color swatches when all variants share one color", () => {
    const p = makeProduct({
      variants: [
        makeVariant({ attributes: { color: "Black", colorHex: "#000", size: "S" } }),
        makeVariant({ attributes: { color: "Black", colorHex: "#000", size: "M" } }),
      ],
    });
    p.defaultVariantId = p.variants[0]!.id;
    renderCard(<ProductCard product={p} />);
    expect(screen.queryByRole("button", { name: "Black" })).not.toBeInTheDocument();
  });

  it("renders the QuickAddButton", () => {
    renderCard(<ProductCard product={makeProduct()} />);
    expect(screen.getByRole("button", { name: "Quick add to bag" })).toBeInTheDocument();
  });

  it("passes disabled=true to QuickAddButton for out-of-stock default variant", () => {
    const variant = makeVariant({ inventoryStatus: "OUT_OF_STOCK" });
    const p = makeProduct({ variants: [variant], defaultVariantId: variant.id });
    renderCard(<ProductCard product={p} />);
    expect(screen.getByRole("button", { name: "Quick add to bag" })).toBeDisabled();
  });

  it("shows a '+N more' indicator when more than 6 color swatches", () => {
    const colors = ["Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink"];
    const variants = colors.map((color) =>
      makeVariant({ attributes: { color, colorHex: "#888888" } })
    );
    const p = makeProduct({ variants });
    p.defaultVariantId = p.variants[0]!.id;
    renderCard(<ProductCard product={p} />);
    expect(screen.getByText("+1")).toBeInTheDocument();
  });
});
