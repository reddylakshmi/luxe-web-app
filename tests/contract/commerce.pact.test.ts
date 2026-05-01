import { describe, it, expect } from "vitest";
import { PactV3, MatchersV3 } from "@pact-foundation/pact";

/**
 * Consumer-driven contract scaffold.
 * In production: run provider verification in backend pipelines; fail frontend deploys on contract breakage.
 */
describe("Commerce API Pact", () => {
  it("GET /products returns paginated product list", async () => {
    const provider = new PactV3({
      consumer: "luxe-frontend",
      provider: "commerce-api"
    });

    provider
      .given("products exist")
      .uponReceiving("a request for products")
      .withRequest({
        method: "GET",
        path: "/products",
        query: { page: "1", pageSize: "24" }
      })
      .willRespondWith({
        status: 200,
        headers: { "content-type": "application/json" },
        body: {
          items: MatchersV3.eachLike(
            {
              id: MatchersV3.string("p_1"),
              slug: MatchersV3.string("product-1"),
              title: MatchersV3.string("Product 1"),
              categoryIds: MatchersV3.eachLike(MatchersV3.string("cat_1")),
              images: MatchersV3.eachLike({
                url: MatchersV3.string("https://cdn.example.com/1.jpg"),
                alt: MatchersV3.string("Image"),
                width: MatchersV3.integer(800),
                height: MatchersV3.integer(800)
              }),
              variants: MatchersV3.eachLike({
                id: MatchersV3.string("v_1"),
                sku: MatchersV3.string("SKU1"),
                title: MatchersV3.string("Default"),
                attributes: MatchersV3.like({ size: "M", color: "Black" }),
                price: {
                  list: { currency: "USD", amount: 1000 },
                  sale: MatchersV3.nullValue(),
                  effective: { currency: "USD", amount: 1000 }
                },
                inventoryStatus: MatchersV3.string("IN_STOCK"),
                availableQuantity: MatchersV3.integer(10)
              }),
              defaultVariantId: MatchersV3.string("v_1"),
              tags: MatchersV3.eachLike(MatchersV3.string("new")),
              updatedAt: MatchersV3.datetime("yyyy-MM-dd'T'HH:mm:ss.SSSX", "2024-01-01T00:00:00.000Z")
            },
            1
          ),
          page: 1,
          pageSize: 24,
          totalItems: 1000
        }
      });

    await provider.executeTest(async (mockServer) => {
      const res = await fetch(`${mockServer.url}/products?page=1&pageSize=24`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.page).toBe(1);
      expect(Array.isArray(body.items)).toBe(true);
    });
  });
});

