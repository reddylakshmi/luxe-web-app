import { z } from "zod";

import {
  ProductListResponseSchema,
  ProductSchema,
  type Product,
  type ProductListResponse
} from "@/entities/product";
import { GRAPHQL_ENDPOINT } from "@/config/env";
import { gqlFetch } from "@/lib/gqlFetch";
import { GET_PRODUCTS, GET_PRODUCT, SEARCH_PRODUCTS } from "@/lib/gql/productOperations";

// ── Types ─────────────────────────────────────────────────────────────────────

export type ProductListFilters = {
  category?: string;
  size?: string;
  color?: string;
  priceMin?: number;
  priceMax?: number;
  page: number;
  pageSize: number;
};

export const ProductListSearchParamsSchema = z.object({
  category: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  priceMin: z.coerce.number().finite().nonnegative().optional(),
  priceMax: z.coerce.number().finite().nonnegative().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional()
});

// ── Queries ───────────────────────────────────────────────────────────────────

/**
 * Fetches a paginated, filtered product list from the GraphQL server.
 * Uses Next.js ISR (force-cache + revalidate:60) — the GraphQL query is
 * treated as a cacheable fetch just like a REST call.
 */
export async function getProductList(filters: ProductListFilters): Promise<ProductListResponse> {
  const data = await gqlFetch<{ products: unknown }>(GRAPHQL_ENDPOINT, GET_PRODUCTS, {
    variables: { filters },
    next: { revalidate: 60 }
  }).catch(() =>
    // Fallback: empty result when GraphQL server is unreachable
    ({
      products: {
        items: [],
        page: filters.page,
        pageSize: filters.pageSize,
        totalItems: 0
      }
    })
  );

  return ProductListResponseSchema.parse(data.products);
}

/**
 * Fetches a single product by slug. Returns the product or throws (caller
 * should call notFound() on GraphQL errors so Next.js renders the 404 page).
 */
export async function getProduct(slug: string): Promise<Product> {
  const data = await gqlFetch<{ product: unknown }>(GRAPHQL_ENDPOINT, GET_PRODUCT, {
    variables: { slug },
    next: { revalidate: 60 }
  });

  const product = ProductSchema.safeParse(data.product);
  if (!product.success) throw new Error(`Product not found: ${slug}`);
  return product.data;
}

export async function searchProducts(
  query: string,
  page = 1,
  pageSize = 24
): Promise<ProductListResponse> {
  if (!query.trim()) return { items: [], page, pageSize, totalItems: 0 };

  const data = await gqlFetch<{ searchProducts: unknown }>(GRAPHQL_ENDPOINT, SEARCH_PRODUCTS, {
    variables: { query, page, pageSize },
    cache: "no-store"
  }).catch(() => ({ searchProducts: { items: [], page, pageSize, totalItems: 0 } }));

  return ProductListResponseSchema.parse(data.searchProducts);
}
