import { describe, it, expect } from "vitest";
import { PactV3, MatchersV3 } from "@pact-foundation/pact";

/**
 * Consumer-driven contract tests.
 * Run provider verification in the backend pipeline — fail frontend deploys on contract breakage.
 * Each interaction below documents the minimum fields the frontend requires from the API.
 */

const { string, integer, boolean, eachLike, like, datetime, nullValue } = MatchersV3;

describe("Commerce API Pact", () => {
  // ── Product list ──────────────────────────────────────────────────────────

  it("GET /products returns a paginated product list with all required fields", async () => {
    const provider = new PactV3({
      consumer: "luxe-frontend",
      provider: "commerce-api",
    });

    provider
      .given("products exist")
      .uponReceiving("a request for the product list")
      .withRequest({ method: "GET", path: "/products", query: { page: "1", pageSize: "24" } })
      .willRespondWith({
        status: 200,
        headers: { "content-type": "application/json" },
        body: {
          items: eachLike(
            {
              id: string("p_1"),
              slug: string("product-1"),
              title: string("Product 1"),
              brand: string("Luxe"),
              description: string("A great product"),
              categoryIds: eachLike(string("women")),
              images: eachLike({
                url: string("https://cdn.example.com/1.jpg"),
                alt: string("Product image"),
                width: integer(600),
                height: integer(800),
              }),
              variants: eachLike({
                id: string("v_1"),
                sku: string("SKU-1"),
                title: string("S / Black"),
                attributes: like({ size: "S", color: "Black", colorHex: "#1A1A1A" }),
                price: {
                  list: { currency: "USD", amount: integer(9900) },
                  sale: nullValue(),
                  effective: { currency: "USD", amount: integer(9900) },
                },
                inventoryStatus: string("IN_STOCK"),
                availableQuantity: integer(10),
              }),
              defaultVariantId: string("v_1"),
              tags: eachLike(string("new")),
              updatedAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSSX", "2025-01-01T00:00:00.000Z"),
              // New fields added in PDP/PLP feature
              isBestSeller: boolean(false),
              rating: like(4.5),
              reviewCount: integer(120),
              fitTypes: eachLike(string("Regular")),
              details: eachLike(string("100% cotton")),
              sizeFit: string("True to size"),
              fabricCare: string("Machine wash cold"),
              shippingReturns: string("Free returns within 30 days"),
            },
            1
          ),
          page: 1,
          pageSize: 24,
          totalItems: integer(100),
        },
      });

    await provider.executeTest(async (mockServer) => {
      const res = await fetch(`${mockServer.url}/products?page=1&pageSize=24`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.page).toBe(1);
      expect(Array.isArray(body.items)).toBe(true);
      // Verify new fields are present in the response shape
      const item = body.items[0];
      expect(typeof item.isBestSeller).toBe("boolean");
      expect(Array.isArray(item.fitTypes)).toBe(true);
      expect(Array.isArray(item.details)).toBe(true);
    });
  });

  // ── Single product ────────────────────────────────────────────────────────

  it("GET /products/:slug returns a single product with all PDP fields", async () => {
    const provider = new PactV3({
      consumer: "luxe-frontend",
      provider: "commerce-api",
    });

    provider
      .given("product with slug 'essential-tee' exists")
      .uponReceiving("a request for a single product by slug")
      .withRequest({ method: "GET", path: "/products/essential-tee" })
      .willRespondWith({
        status: 200,
        headers: { "content-type": "application/json" },
        body: {
          id: string("p_1"),
          slug: string("essential-tee"),
          title: string("Essential Tee"),
          brand: string("Luxe"),
          categoryIds: eachLike(string("women-tops")),
          images: eachLike({
            url: string("https://cdn.example.com/tee.jpg"),
            alt: string("Essential Tee"),
            width: integer(600),
            height: integer(800),
          }),
          variants: eachLike({
            id: string("v_1"),
            sku: string("SKU-1"),
            title: string("S / Black"),
            attributes: like({ size: "S", color: "Black", colorHex: "#1A1A1A" }),
            price: {
              list: { currency: "USD", amount: integer(9900) },
              sale: nullValue(),
              effective: { currency: "USD", amount: integer(9900) },
            },
            inventoryStatus: string("IN_STOCK"),
            availableQuantity: integer(5),
          }),
          defaultVariantId: string("v_1"),
          tags: [],
          updatedAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSSX", "2025-01-01T00:00:00.000Z"),
          isBestSeller: boolean(true),
          rating: like(4.7),
          reviewCount: integer(312),
          fitTypes: eachLike(string("Regular")),
          details: eachLike(string("100% cotton")),
          sizeFit: string("True to size"),
          fabricCare: string("Machine wash cold"),
          shippingReturns: string("Free returns within 30 days"),
        },
      });

    await provider.executeTest(async (mockServer) => {
      const res = await fetch(`${mockServer.url}/products/essential-tee`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.slug).toBe("essential-tee");
      expect(typeof body.isBestSeller).toBe("boolean");
    });
  });

  // ── Product reviews ───────────────────────────────────────────────────────

  it("GET /products/:id/reviews returns paginated reviews", async () => {
    const provider = new PactV3({
      consumer: "luxe-frontend",
      provider: "commerce-api",
    });

    provider
      .given("reviews exist for product p_1")
      .uponReceiving("a request for product reviews")
      .withRequest({
        method: "GET",
        path: "/products/p_1/reviews",
        query: { page: "1", pageSize: "6" },
      })
      .willRespondWith({
        status: 200,
        headers: { "content-type": "application/json" },
        body: {
          items: eachLike({
            id: string("rev_1"),
            productId: string("p_1"),
            userName: string("Jane D."),
            rating: integer(5),
            title: string("Love it!"),
            body: string("Perfect fit and great quality."),
            date: string("2025-03-15T00:00:00.000Z"),
            helpfulCount: integer(8),
            verifiedPurchase: boolean(true),
            photos: [],
          }),
          page: 1,
          pageSize: 6,
          totalItems: integer(42),
        },
      });

    await provider.executeTest(async (mockServer) => {
      const res = await fetch(`${mockServer.url}/products/p_1/reviews?page=1&pageSize=6`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(Array.isArray(body.items)).toBe(true);
      const review = body.items[0];
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
    });
  });
});
