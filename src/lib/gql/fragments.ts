// Shared field selections — compose these into queries and mutations below.

export const MONEY_FIELDS = `
  currency
  amount
`;

export const PRICE_FIELDS = `
  list { ${MONEY_FIELDS} }
  sale { ${MONEY_FIELDS} }
  effective { ${MONEY_FIELDS} }
`;

export const PRODUCT_IMAGE_FIELDS = `
  url
  alt
  width
  height
`;

export const PRODUCT_VARIANT_FIELDS = `
  id
  sku
  title
  attributes
  price { ${PRICE_FIELDS} }
  inventoryStatus
  availableQuantity
`;

export const PRODUCT_FIELDS = `
  id
  slug
  title
  brand
  description
  categoryIds
  images { ${PRODUCT_IMAGE_FIELDS} }
  variants { ${PRODUCT_VARIANT_FIELDS} }
  defaultVariantId
  tags
  updatedAt
  isBestSeller
  rating
  reviewCount
  fitTypes
  details
  sizeFit
  fabricCare
  shippingReturns
`;

export const REVIEW_FIELDS = `
  id
  productId
  userName
  rating
  title
  body
  date
  helpfulCount
  verifiedPurchase
  photos
`;

export const CUSTOMER_PHOTO_FIELDS = `
  id
  productId
  imageUrl
  userName
  caption
  likes
  date
`;

export const STORE_FIELDS = `
  id
  name
  address
  city
  state
  zip
  phone
  distance
  inStock
  quantity
`;

export const CART_LINE_ITEM_FIELDS = `
  id
  productId
  variantId
  sku
  title
  quantity
  unitPrice { ${MONEY_FIELDS} }
  lineTotal { ${MONEY_FIELDS} }
  imageUrl
`;

export const CART_PROMOTION_FIELDS = `
  code
  description
  discountTotal { ${MONEY_FIELDS} }
`;

export const CART_TOTALS_FIELDS = `
  subtotal  { ${MONEY_FIELDS} }
  discounts { ${MONEY_FIELDS} }
  shipping  { ${MONEY_FIELDS} }
  tax       { ${MONEY_FIELDS} }
  total     { ${MONEY_FIELDS} }
`;

export const CART_FIELDS = `
  id
  currency
  items      { ${CART_LINE_ITEM_FIELDS} }
  promotions { ${CART_PROMOTION_FIELDS} }
  totals     { ${CART_TOTALS_FIELDS} }
  updatedAt
`;
