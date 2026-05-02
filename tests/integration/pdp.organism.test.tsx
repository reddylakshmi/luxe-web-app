import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { PDPOrganism } from "@/ui/organisms/PDPOrganism";
import { makeMultiVariantProduct, makeProduct, makeReview, usd } from "../helpers/factories";

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const mockAddItem = vi.fn();

vi.mock("@/ui/hooks/useCart", () => ({
  useCart: () => ({
    addItem: {
      mutate: mockAddItem,
      mutateAsync: mockAddItem,
      isPending: false,
      isSuccess: false,
      isError: false,
    },
  }),
}));

vi.mock("@/ui/hooks/useAuth", () => ({
  useAuth: (selector?: (s: { user: null }) => unknown) => {
    const state = { user: null };
    return selector ? selector(state) : state;
  },
}));

// ── MSW server ────────────────────────────────────────────────────────────────

const server = setupServer(
  graphql.query("GetProductReviews", () =>
    HttpResponse.json({
      data: {
        productReviews: {
          items: [makeReview({ title: "Fits perfectly", rating: 5 })],
          page: 1,
          pageSize: 6,
          totalItems: 1,
        },
      },
    })
  ),
  graphql.query("GetCustomerPhotos", () =>
    HttpResponse.json({ data: { customerPhotos: [] } })
  ),
  graphql.query("GetWearItWith", () =>
    HttpResponse.json({ data: { wearItWith: [] } })
  ),
  graphql.query("GetCustomersAlsoLiked", () =>
    HttpResponse.json({ data: { customersAlsoLiked: [] } })
  ),
  graphql.query("GetCustomersAlsoPurchased", () =>
    HttpResponse.json({ data: { customersAlsoPurchased: [] } })
  ),
  graphql.query("GetNearbyStores", () =>
    HttpResponse.json({ data: { nearbyStores: [] } })
  )
);

beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
afterEach(() => {
  server.resetHandlers();
  mockAddItem.mockReset();
});
afterAll(() => server.close());

// ── Helper ────────────────────────────────────────────────────────────────────

function renderPDP(product = makeMultiVariantProduct()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PDPOrganism product={product} />
    </QueryClientProvider>
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("PDPOrganism — core product info", () => {
  it("renders the product title", () => {
    renderPDP();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Classic Shirt");
  });

  it("renders the brand name", () => {
    renderPDP();
    expect(screen.getByText("Luxe")).toBeInTheDocument();
  });

  it("shows 'Best Seller' badge for best-seller products", () => {
    renderPDP();
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
  });

  it("renders star rating when product has reviews", () => {
    renderPDP();
    // Rating appears in both product header and ReviewSection — at least one must exist
    expect(screen.getAllByText("(312)").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("4.7").length).toBeGreaterThanOrEqual(1);
  });

  it("renders the list price", () => {
    renderPDP();
    expect(screen.getByText(/\$99/)).toBeInTheDocument();
  });

  it("renders product description when present", () => {
    const p = makeProduct({ description: "A timeless piece for every wardrobe." });
    renderPDP(p);
    expect(screen.getByText("A timeless piece for every wardrobe.")).toBeInTheDocument();
  });
});

describe("PDPOrganism — sale pricing", () => {
  it("shows sale price and discount percentage for sale variants", () => {
    const p = makeProduct();
    // Set sale on the default variant
    p.variants[0]!.price = { list: usd(10000), sale: usd(7000), effective: usd(7000) };
    renderPDP(p);
    expect(screen.getByText(/\$70/)).toBeInTheDocument();
    expect(screen.getByText(/\$100/)).toBeInTheDocument();
    expect(screen.getByText(/Save 30%/)).toBeInTheDocument();
  });

  it("shows 'Only a few left' for LOW_STOCK variant", () => {
    const p = makeProduct();
    p.variants[0]!.inventoryStatus = "LOW_STOCK";
    renderPDP(p);
    expect(screen.getByText(/Only a few left/i)).toBeInTheDocument();
  });
});

describe("PDPOrganism — color selection", () => {
  it("renders color swatches for each unique color", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: "Black" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "White" })).toBeInTheDocument();
  });

  it("shows the selected color label next to the 'Color' heading", () => {
    renderPDP();
    // Default variant is Black
    expect(screen.getByText("Black")).toBeInTheDocument();
  });

  it("updates the selected color label when a swatch is clicked", async () => {
    const user = userEvent.setup();
    renderPDP();
    await user.click(screen.getByRole("button", { name: "White" }));
    // The inline label next to "Color —" should now show White
    expect(screen.getByText("White")).toBeInTheDocument();
  });
});

describe("PDPOrganism — size selection", () => {
  it("renders size buttons for each unique size", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: "S" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "M" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "L" })).toBeInTheDocument();
  });

  it("size L is disabled because its variant is OUT_OF_STOCK", () => {
    renderPDP();
    // In makeMultiVariantProduct, L/Black is OUT_OF_STOCK
    expect(screen.getByRole("button", { name: "L" })).toBeDisabled();
  });

  it("clicking a size button selects that size", async () => {
    const user = userEvent.setup();
    renderPDP();
    const mButton = screen.getByRole("button", { name: "M" });
    await user.click(mButton);
    expect(mButton).toHaveClass("bg-obsidian");
  });
});

describe("PDPOrganism — fit types", () => {
  it("renders fit type buttons when multiple fit types exist", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: "Regular" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Petite" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tall" })).toBeInTheDocument();
  });

  it("first fit type is selected by default", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: "Regular" })).toHaveClass("bg-obsidian");
  });

  it("does not render fit type section when only one fit type", () => {
    const p = makeProduct({ fitTypes: ["Regular"] });
    renderPDP(p);
    expect(screen.queryByRole("button", { name: "Regular" })).not.toBeInTheDocument();
  });
});

describe("PDPOrganism — Size Guide modal", () => {
  it("shows Size Guide link button", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: /Size Guide/i })).toBeInTheDocument();
  });

  it("opens the size guide modal when the link is clicked", async () => {
    const user = userEvent.setup();
    renderPDP();
    await user.click(screen.getByRole("button", { name: /Size Guide/i }));
    expect(screen.getByText(/All measurements are in inches/i)).toBeInTheDocument();
  });

  it("closes the size guide modal on Escape", async () => {
    const user = userEvent.setup();
    renderPDP();
    await user.click(screen.getByRole("button", { name: /Size Guide/i }));
    await user.keyboard("{Escape}");
    expect(screen.queryByText(/All measurements are in inches/i)).not.toBeInTheDocument();
  });
});

describe("PDPOrganism — Add to Bag", () => {
  it("renders the Add to Bag button", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: "Add to Bag" })).toBeInTheDocument();
  });

  it("calls addItem.mutate with correct ids when Add to Bag is clicked", async () => {
    const user = userEvent.setup();
    const p = makeMultiVariantProduct();
    renderPDP(p);
    await user.click(screen.getByRole("button", { name: "Add to Bag" }));
    expect(mockAddItem).toHaveBeenCalledWith({
      productId: p.id,
      variantId: p.defaultVariantId,
      quantity: 1,
    });
  });

  it("shows 'Out of Stock' button when default variant is OOS", () => {
    const p = makeProduct();
    p.variants[0]!.inventoryStatus = "OUT_OF_STOCK";
    renderPDP(p);
    expect(screen.getByRole("button", { name: "Out of Stock" })).toBeDisabled();
  });
});

describe("PDPOrganism — accordions", () => {
  it("renders the Details accordion section", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: /Details/i })).toBeInTheDocument();
  });

  it("renders Fabric & Care accordion", () => {
    renderPDP();
    expect(screen.getByRole("button", { name: /Fabric & Care/i })).toBeInTheDocument();
  });

  it("details content is visible because first accordion is open", () => {
    renderPDP();
    expect(screen.getByText("100% cotton")).toBeInTheDocument();
  });
});

describe("PDPOrganism — shipping info", () => {
  it("shows free shipping threshold for unauthenticated user (no tier)", () => {
    renderPDP();
    expect(screen.getByText(/Free shipping on orders over/i)).toBeInTheDocument();
    expect(screen.getByText("$75")).toBeInTheDocument();
  });
});

describe("PDPOrganism — reviews section (async)", () => {
  it("renders the customer reviews section heading", async () => {
    renderPDP();
    expect(await screen.findByText("Customer Reviews")).toBeInTheDocument();
  });

  it("renders a review fetched from the API", async () => {
    renderPDP();
    expect(await screen.findByText("Fits perfectly")).toBeInTheDocument();
  });
});
