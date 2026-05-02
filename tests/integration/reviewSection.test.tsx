import * as React from "react";
import { afterAll, afterEach, beforeAll, describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ReviewSection } from "@/ui/organisms/ReviewSection";
import { makeReview } from "../helpers/factories";

// ── MSW server ────────────────────────────────────────────────────────────────

let reviewsResponse = {
  items: [
    makeReview({ rating: 5, title: "Excellent quality", userName: "Alice T." }),
    makeReview({ rating: 4, title: "Great but runs small", userName: "Bob K.", verifiedPurchase: false }),
  ],
  page: 1,
  pageSize: 6,
  totalItems: 2,
};

const server = setupServer(
  graphql.query("GetProductReviews", () =>
    HttpResponse.json({ data: { productReviews: reviewsResponse } })
  )
);

beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderSection(productId = "p_1") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ReviewSection productId={productId} rating={4.7} reviewCount={2} />
    </QueryClientProvider>
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("ReviewSection", () => {
  it("renders the section heading", async () => {
    renderSection();
    expect(await screen.findByText("Customer Reviews")).toBeInTheDocument();
  });

  it("renders the aggregate star rating and count", async () => {
    renderSection();
    // Heading area has rating=4.7 and count=2
    expect(await screen.findByText("(2)")).toBeInTheDocument();
    expect(screen.getByText("4.7")).toBeInTheDocument();
  });

  it("renders review cards with title and author", async () => {
    renderSection();
    expect(await screen.findByText("Excellent quality")).toBeInTheDocument();
    expect(screen.getByText("Alice T.")).toBeInTheDocument();
    expect(screen.getByText("Great but runs small")).toBeInTheDocument();
  });

  it("shows 'Verified' badge for verified purchases", async () => {
    renderSection();
    await screen.findByText("Excellent quality");
    const badges = screen.getAllByText("Verified");
    expect(badges.length).toBeGreaterThanOrEqual(1);
  });

  it("does not show 'Verified' badge for unverified purchases", async () => {
    renderSection();
    await screen.findByText("Great but runs small");
    // Bob K. is not verified — only one Verified badge should exist
    const badges = screen.queryAllByText("Verified");
    expect(badges).toHaveLength(1);
  });

  it("shows empty state when no reviews exist", async () => {
    server.use(
      graphql.query("GetProductReviews", () =>
        HttpResponse.json({
          data: { productReviews: { items: [], page: 1, pageSize: 6, totalItems: 0 } },
        })
      )
    );
    renderSection();
    expect(await screen.findByText("No reviews yet")).toBeInTheDocument();
  });

  it("renders sort dropdown with default option 'Most Recent'", async () => {
    renderSection();
    await screen.findByText("Customer Reviews");
    const select = screen.getByRole("combobox");
    expect(select).toHaveValue("recent");
  });

  it("shows star filter buttons 1★ through 5★", async () => {
    renderSection();
    await screen.findByText("Customer Reviews");
    for (const star of ["5★", "4★", "3★", "2★", "1★"]) {
      expect(screen.getByRole("button", { name: star })).toBeInTheDocument();
    }
  });

  it("shows a Clear button when a star filter is active", async () => {
    const user = userEvent.setup();
    renderSection();
    await screen.findByText("Customer Reviews");
    await user.click(screen.getByRole("button", { name: "5★" }));
    expect(screen.getByRole("button", { name: /clear/i })).toBeInTheDocument();
  });

  it("shows pagination when totalItems > pageSize", async () => {
    server.use(
      graphql.query("GetProductReviews", () =>
        HttpResponse.json({
          data: {
            productReviews: {
              items: [makeReview()],
              page: 1,
              pageSize: 6,
              totalItems: 13,
            },
          },
        })
      )
    );
    renderSection();
    expect(await screen.findByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("Previous button is disabled on page 1", async () => {
    server.use(
      graphql.query("GetProductReviews", () =>
        HttpResponse.json({
          data: {
            productReviews: { items: [makeReview()], page: 1, pageSize: 6, totalItems: 13 },
          },
        })
      )
    );
    renderSection();
    const prev = await screen.findByRole("button", { name: "Previous" });
    expect(prev).toBeDisabled();
  });
});
