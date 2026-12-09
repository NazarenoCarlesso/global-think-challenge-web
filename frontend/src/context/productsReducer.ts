import { ProductsAction, ProductsState } from "@/interfaces";

export const productsReducer = (state: ProductsState, action: ProductsAction): ProductsState => {
  switch (action.type) {
    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload,
      };
    case "RESTORE_PERSISTED_STATE":
      return {
        ...state,
        favorites: action.payload.favorites,
        cart: action.payload.cart,
      };
    case "SET_PRODUCTS": {
      const initializeFavorites = action.initializeFavorites ?? state.products.length === 0;
      return {
        ...state,
        products: action.payload,
        favorites: initializeFavorites
          ? action.payload.filter((p) => p.fav).map((p) => p.id)
          : state.favorites,
        loading: false,
      };
    }
    case "SET_FAVORITE": {
      const index = state.favorites.indexOf(action.payload);
      return {
        ...state,
        favorites: index === -1
          ? [...state.favorites, action.payload]
          : state.favorites.filter((fav) => fav !== action.payload),
      };
    }
    case "ADD_TO_CART":
      return {
        ...state,
        cart: [...state.cart, { ...action.payload, quantity: 1 }],
      };
    case "INCREASE_FROM_CART":
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.id === action.payload ? { ...item, quantity: item.quantity + 1 } : item
        ),
      };
    case "DECREASE_FROM_CART":
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.id === action.payload ? { ...item, quantity: item.quantity - 1 } : item
        ),
      };
    case "REMOVE_FROM_CART":
      return {
        ...state,
        cart: state.cart.filter((item) => item.id !== action.payload),
      };
    case "CLEAR_CART":
      return {
        ...state,
        cart: [],
      };
    default:
      return state;
  }
};
