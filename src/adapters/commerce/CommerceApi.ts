import { z } from "zod";

import {
  ProductListResponseSchema,
  ProductSchema,
  type Product,
  type ProductListResponse
} from "@/entities/product";
import {
  ReviewListResponseSchema,
  CustomerPhotoSchema,
  StoreSchema,
  type ReviewListResponse,
  type CustomerPhoto,
  type Store,
} from "@/entities/review";
import { GRAPHQL_ENDPOINT } from "@/config/env";
import { gqlFetch } from "@/lib/gqlFetch";
import {
  GET_PRODUCTS,
  GET_PRODUCT,
  SEARCH_PRODUCTS,
  GET_PRODUCT_REVIEWS,
  GET_CUSTOMER_PHOTOS,
  GET_WEAR_IT_WITH,
  GET_CUSTOMERS_ALSO_LIKED,
  GET_CUSTOMERS_ALSO_PURCHASED,
  GET_NEARBY_STORES,
} from "@/lib/gql/productOperations";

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

export async function getProductList(filters: ProductListFilters): Promise<ProductListResponse> {
  const data = await gqlFetch<{ products: unknown }>(GRAPHQL_ENDPOINT, GET_PRODUCTS, {
    variables: { filters },
    next: { revalidate: 60 }
  }).catch(() => ({
    products: {
      items: [],
      page: filters.page,
      pageSize: filters.pageSize,
      totalItems: 0
    }
  }));

  return ProductListResponseSchema.parse(data.products);
}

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

export async function getProductReviews(
  productId: string,
  page = 1,
  pageSize = 6,
  sortBy = "recent",
  filterRating?: number
): Promise<ReviewListResponse> {
  const data = await gqlFetch<{ productReviews: unknown }>(GRAPHQL_ENDPOINT, GET_PRODUCT_REVIEWS, {
    variables: { productId, page, pageSize, sortBy, filterRating },
    cache: "no-store"
  }).catch(() => ({ productReviews: { items: [], page, pageSize, totalItems: 0 } }));

  return ReviewListResponseSchema.parse(data.productReviews);
}

export async function getCustomerPhotos(
  productId: string,
  page = 1,
  pageSize = 9
): Promise<CustomerPhoto[]> {
  const data = await gqlFetch<{ customerPhotos: unknown[] }>(GRAPHQL_ENDPOINT, GET_CUSTOMER_PHOTOS, {
    variables: { productId, page, pageSize },
    next: { revalidate: 300 }
  }).catch(() => ({ customerPhotos: [] }));

  return z.array(CustomerPhotoSchema).parse(data.customerPhotos);
}

export async function getWearItWith(productId: string): Promise<Product[]> {
  const data = await gqlFetch<{ wearItWith: unknown[] }>(GRAPHQL_ENDPOINT, GET_WEAR_IT_WITH, {
    variables: { productId },
    next: { revalidate: 300 }
  }).catch(() => ({ wearItWith: [] }));

  return z.array(ProductSchema).parse(data.wearItWith);
}

export async function getCustomersAlsoLiked(productId: string): Promise<Product[]> {
  const data = await gqlFetch<{ customersAlsoLiked: unknown[] }>(GRAPHQL_ENDPOINT, GET_CUSTOMERS_ALSO_LIKED, {
    variables: { productId },
    next: { revalidate: 300 }
  }).catch(() => ({ customersAlsoLiked: [] }));

  return z.array(ProductSchema).parse(data.customersAlsoLiked);
}

export async function getCustomersAlsoPurchased(productId: string): Promise<Product[]> {
  const data = await gqlFetch<{ customersAlsoPurchased: unknown[] }>(GRAPHQL_ENDPOINT, GET_CUSTOMERS_ALSO_PURCHASED, {
    variables: { productId },
    next: { revalidate: 300 }
  }).catch(() => ({ customersAlsoPurchased: [] }));

  return z.array(ProductSchema).parse(data.customersAlsoPurchased);
}

export async function getNearbyStores(productId: string, zip: string): Promise<Store[]> {
  const data = await gqlFetch<{ nearbyStores: unknown[] }>(GRAPHQL_ENDPOINT, GET_NEARBY_STORES, {
    variables: { productId, zip },
    cache: "no-store"
  }).catch(() => ({ nearbyStores: [] }));

  return z.array(StoreSchema).parse(data.nearbyStores);
}
