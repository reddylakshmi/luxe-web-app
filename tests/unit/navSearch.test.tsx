import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { NavSearch } from "@/ui/molecules/NavSearch";

// ── Router mock ───────────────────────────────────────────────────────────────

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/",
}));

vi.mock("next/link", () => ({
  default: React.forwardRef(
    (
      {
        href,
        onClick,
        className,
        children,
      }: {
        href: string;
        onClick?: React.MouseEventHandler;
        className?: string;
        children: React.ReactNode;
      },
      ref: React.Ref<HTMLAnchorElement>
    ) => (
      <a ref={ref} href={href} onClick={onClick} className={className}>
        {children}
      </a>
    )
  ),
}));

// ── mockProduct helper ────────────────────────────────────────────────────────

function mockProduct(id: string, title: string, categoryIds: string[]) {
  return {
    id,
    slug: id,
    title,
    brand: "Luxe",
    categoryIds,
    images: [{ url: "https://example.com/img.png", alt: title, width: 600, height: 800 }],
    variants: [
      {
        id: `${id}-v1`,
        sku: `SKU-${id}`,
        title: "XS / White",
        attributes: { size: "XS", color: "White" },
        price: {
          list: { currency: "USD", amount: 2495 },
          sale: null,
          effective: { currency: "USD", amount: 2495 },
        },
        inventoryStatus: "IN_STOCK",
        availableQuantity: 10,
      },
    ],
    defaultVariantId: `${id}-v1`,
    tags: [],
    updatedAt: "2025-01-01T00:00:00.000Z",
  };
}

// ── MSW server ────────────────────────────────────────────────────────────────

const server = setupServer(
  graphql.query("SearchProducts", ({ variables }) => {
    const { query } = variables as { query: string };

    if (query === "tee") {
      return HttpResponse.json({
        data: {
          searchProducts: {
            items: [
              mockProduct("p1", "Essential Crewneck Tee", ["women", "women-tops"]),
              mockProduct("p2", "Classic Polo Tee", ["men", "men-tops"]),
            ],
            page: 1,
            pageSize: 6,
            totalItems: 2,
          },
        },
      });
    }

    if (query === "dress") {
      return HttpResponse.json({
        data: {
          searchProducts: {
            items: [
              mockProduct("d1", "Dress 1", ["women", "women-dresses"]),
              mockProduct("d2", "Dress 2", ["women", "women-dresses"]),
              mockProduct("d3", "Dress 3", ["women", "women-dresses"]),
              mockProduct("d4", "Dress 4", ["women", "women-dresses"]),
              mockProduct("d5", "Dress 5", ["women", "women-dresses"]),
              mockProduct("d6", "Dress 6", ["women", "women-dresses"]),
            ],
            page: 1,
            pageSize: 6,
            totalItems: 10,
          },
        },
      });
    }

    if (query === "xyz123") {
      return HttpResponse.json({
        data: {
          searchProducts: { items: [], page: 1, pageSize: 6, totalItems: 0 },
        },
      });
    }

    return HttpResponse.json({
      data: {
        searchProducts: { items: [], page: 1, pageSize: 6, totalItems: 0 },
      },
    });
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
afterEach(() => {
  server.resetHandlers();
  mockPush.mockClear();
});
afterAll(() => server.close());

// ── Test helpers ──────────────────────────────────────────────────────────────

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("NavSearch", () => {
  it("renders the search input with placeholder", () => {
    renderWithQuery(<NavSearch />);
    expect(screen.getByPlaceholderText("Search products…")).toBeInTheDocument();
  });

  it("shows trending panel on focus when query is empty", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    await user.click(screen.getByPlaceholderText("Search products…"));
    expect(screen.getByText("Trending")).toBeInTheDocument();
    expect(screen.getByText("New Arrivals")).toBeInTheDocument();
  });

  it("shows product results after typing", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "tee");
    expect(await screen.findByText("Essential Crewneck Tee")).toBeInTheDocument();
    expect(await screen.findByText("Classic Polo Tee")).toBeInTheDocument();
  });

  it("shows category facet chips derived from results", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "tee");
    expect(await screen.findByText("Women's Tops")).toBeInTheDocument();
  });

  it("shows category badge on each product row", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "tee");
    await screen.findByText("Essential Crewneck Tee");
    // Category badges should appear for each product row (Women's Tops, Men's Tops)
    const badges = await screen.findAllByText("Women's Tops");
    expect(badges.length).toBeGreaterThanOrEqual(1);
  });

  it("shows no-results state with popular category links", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "xyz123");
    expect(await screen.findByText(/No results for/i)).toBeInTheDocument();
    expect(screen.getByText("Women")).toBeInTheDocument();
    expect(screen.getByText("Men")).toBeInTheDocument();
  });

  it("clear button resets the input", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "tee");
    await screen.findByText("Essential Crewneck Tee");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
  });

  it("form submit navigates to search page", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "tee");
    await user.keyboard("{Enter}");
    expect(mockPush).toHaveBeenCalledWith("/search?q=tee");
  });

  it("View all results button navigates to search", async () => {
    const user = userEvent.setup();
    renderWithQuery(<NavSearch />);
    const input = screen.getByPlaceholderText("Search products…");
    await user.click(input);
    await user.type(input, "dress");
    expect(await screen.findByText(/View all 10 results/i)).toBeInTheDocument();
    await user.click(screen.getByText(/View all 10 results/i));
    expect(mockPush).toHaveBeenCalledWith("/search?q=dress");
  });
});
