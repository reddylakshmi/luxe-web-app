import { PRODUCT_FIELDS, REVIEW_FIELDS, CUSTOMER_PHOTO_FIELDS, STORE_FIELDS } from "./fragments";

export const GET_PRODUCTS = `
  query GetProducts($filters: ProductListFilters) {
    products(filters: $filters) {
      items { ${PRODUCT_FIELDS} }
      page
      pageSize
      totalItems
    }
  }
`;

export const GET_PRODUCT = `
  query GetProduct($slug: String!) {
    product(slug: $slug) { ${PRODUCT_FIELDS} }
  }
`;

export const SEARCH_PRODUCTS = `
  query SearchProducts($query: String!, $page: Int, $pageSize: Int) {
    searchProducts(query: $query, page: $page, pageSize: $pageSize) {
      items { ${PRODUCT_FIELDS} }
      page
      pageSize
      totalItems
    }
  }
`;

export const GET_PRODUCT_REVIEWS = `
  query GetProductReviews($productId: String!, $page: Int, $pageSize: Int, $sortBy: String, $filterRating: Int) {
    productReviews(productId: $productId, page: $page, pageSize: $pageSize, sortBy: $sortBy, filterRating: $filterRating) {
      items { ${REVIEW_FIELDS} }
      page
      pageSize
      totalItems
    }
  }
`;

export const GET_CUSTOMER_PHOTOS = `
  query GetCustomerPhotos($productId: String!, $page: Int, $pageSize: Int) {
    customerPhotos(productId: $productId, page: $page, pageSize: $pageSize) {
      ${CUSTOMER_PHOTO_FIELDS}
    }
  }
`;

export const GET_WEAR_IT_WITH = `
  query GetWearItWith($productId: String!) {
    wearItWith(productId: $productId) { ${PRODUCT_FIELDS} }
  }
`;

export const GET_CUSTOMERS_ALSO_LIKED = `
  query GetCustomersAlsoLiked($productId: String!) {
    customersAlsoLiked(productId: $productId) { ${PRODUCT_FIELDS} }
  }
`;

export const GET_CUSTOMERS_ALSO_PURCHASED = `
  query GetCustomersAlsoPurchased($productId: String!) {
    customersAlsoPurchased(productId: $productId) { ${PRODUCT_FIELDS} }
  }
`;

export const GET_NEARBY_STORES = `
  query GetNearbyStores($productId: String!, $zip: String!) {
    nearbyStores(productId: $productId, zip: $zip) {
      ${STORE_FIELDS}
    }
  }
`;
