"use client";

import { createContext, ReactNode, useCallback, useMemo, useReducer, useState } from "react";
import { usePathname } from "next/navigation";
import { PRODUCTS_INITIAL_STATE } from "@/constants";
import { Product, ProductContextType, ProductSortOption } from "@/interfaces";
import { productsReducer } from "./productsReducer";
import { createProductsActions } from "./productsActions";
import { useProductFilters, useProductsCatalog, useStorePersistence } from "@/hooks";
import {
  notifyCartCleared,
  notifyFavoriteAdded,
  notifyFavoriteRemoved,
  notifyProductAddedToCart,
  notifyProductRemovedFromCart,
  notifyProductUnitDecreased,
} from "@/utils";

export const ProductsContext = createContext<ProductContextType | null>(null);

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isCatalogRoute = !pathname || pathname === "/";
  const [state, dispatch] = useReducer(productsReducer, PRODUCTS_INITIAL_STATE);
  const actions = useMemo(() => createProductsActions(dispatch), [dispatch]);

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [sortBy, setSortByState] = useState<ProductSortOption>("relevance");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const markProductsLoaded = useCallback(() => setProductsLoaded(true), []);

  const {
    isCartOpen,
    toggleCart,
    persistenceReady,
    hasStoredFavorites,
  } = useStorePersistence({
    favorites: state.favorites,
    cart: state.cart,
    actions,
    productsLoaded,
    catalogEnabled: isCatalogRoute,
  });

  const {
    currentPage,
    filter,
    categoryFilter,
    filtersReady,
    nextPage: advancePage,
    prevPage: regressPage,
    resetPage,
    changeSearchTerm,
    selectCategory,
    clearFilters: clearUrlFilters,
  } = useProductFilters();

  const setSortBy = useCallback(
    (nextSort: ProductSortOption) => {
      resetPage();
      setSortByState(nextSort);
    },
    [resetPage]
  );

  const toggleOnlyFavorites = useCallback(() => {
    resetPage();
    setOnlyFavorites((prev) => !prev);
  }, [resetPage]);

  const clearFilters = useCallback(() => {
    clearUrlFilters();
    setSortByState("relevance");
    setOnlyFavorites(false);
  }, [clearUrlFilters]);

  const {
    categories,
    totalPages,
    totalProducts,
    error,
  } = useProductsCatalog({
    currentPage,
    filter,
    categoryFilter,
    persistenceReady,
    filtersReady,
    hasStoredFavorites,
    actions,
    onProductsLoaded: markProductsLoaded,
    enabled: isCatalogRoute,
    sortBy,
    favoriteIds: onlyFavorites ? state.favorites : undefined,
  });

  const nextPage = useCallback(() => advancePage(totalPages), [advancePage, totalPages]);
  const prevPage = useCallback(() => regressPage(), [regressPage]);

  const toggleFavorite = useCallback(
    (id: number) => {
      const isFavorite = state.favorites.includes(id);
      actions.setFavorite(id);

      if (isFavorite) notifyFavoriteRemoved();
      else notifyFavoriteAdded();
    },
    [state.favorites, actions]
  );

  const addToCart = useCallback(
    (product: Product) => {
      const index = state.cart.findIndex((item) => item.id === product.id);

      notifyProductAddedToCart();

      if (index === -1) {
        return actions.addToCart(product);
      }

      return actions.increaseFromCart(product.id);
    },
    [state.cart, actions]
  );

  const decreaseFromCart = useCallback(
    (id: number) => {
      const index = state.cart.findIndex((item) => item.id === id);

      if (index === -1) return null;

      const cartItem = state.cart[index];
      if (cartItem.quantity === 1) {
        notifyProductRemovedFromCart(cartItem.titulo);
        return actions.removeFromCart(id);
      }

      notifyProductUnitDecreased(cartItem.titulo);
      return actions.decreaseFromCart(id);
    },
    [state.cart, actions]
  );

  const removeFromCart = useCallback(
    (id: number) => {
      const item = state.cart.find((cartItem) => cartItem.id === id);
      if (!item) return;

      notifyProductRemovedFromCart(item.titulo);
      actions.removeFromCart(id);
    },
    [state.cart, actions]
  );

  const clearCart = useCallback(() => {
    if (state.cart.length === 0) return;

    actions.clearCart();
    notifyCartCleared();
  }, [state.cart.length, actions]);

  const contextValue = useMemo<ProductContextType>(
    () => ({
      ...state,
      toggleFavorite,
      filter,
      hasLoadedProducts: productsLoaded,
      changeSearchTerm,
      selectCategory,
      clearFilters,
      categoryFilter,
      categories,
      currentPage,
      totalPages,
      totalProducts,
      nextPage,
      prevPage,
      error,
      addToCart,
      decreaseFromCart,
      clearCart,
      isCartOpen,
      toggleCart,
      removeFromCart,
      sortBy,
      setSortBy,
      onlyFavorites,
      toggleOnlyFavorites,
    }),
    [
      state,
      toggleFavorite,
      filter,
      productsLoaded,
      changeSearchTerm,
      selectCategory,
      clearFilters,
      categoryFilter,
      categories,
      currentPage,
      totalPages,
      totalProducts,
      nextPage,
      prevPage,
      error,
      addToCart,
      decreaseFromCart,
      clearCart,
      isCartOpen,
      toggleCart,
      removeFromCart,
      sortBy,
      setSortBy,
      onlyFavorites,
      toggleOnlyFavorites,
    ]
  );

  return (
    <ProductsContext.Provider value={contextValue}>
      {children}
    </ProductsContext.Provider>
  );
};
