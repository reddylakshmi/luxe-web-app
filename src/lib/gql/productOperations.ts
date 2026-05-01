import { PRODUCT_FIELDS } from "./fragments";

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
