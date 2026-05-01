import { CART_FIELDS } from "./fragments";

export const GET_CART = `
  query GetCart {
    cart { ${CART_FIELDS} }
  }
`;

export const ADD_CART_ITEM = `
  mutation AddCartItem($input: AddCartItemInput!) {
    addCartItem(input: $input) {
      cart { ${CART_FIELDS} }
    }
  }
`;

export const REMOVE_CART_ITEM = `
  mutation RemoveCartItem($itemId: String!) {
    removeCartItem(itemId: $itemId) {
      cart { ${CART_FIELDS} }
    }
  }
`;

export const UPDATE_CART_ITEM_QUANTITY = `
  mutation UpdateCartItemQuantity($input: UpdateCartItemInput!) {
    updateCartItemQuantity(input: $input) {
      cart { ${CART_FIELDS} }
    }
  }
`;

export const APPLY_PROMO_CODE = `
  mutation ApplyPromoCode($input: ApplyPromoInput!) {
    applyPromoCode(input: $input) {
      cart { ${CART_FIELDS} }
    }
  }
`;
