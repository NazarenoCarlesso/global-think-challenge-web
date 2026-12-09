"use client";

import { useEffect, useRef, useState } from "react";
import { UseProductsCatalogProps } from "@/interfaces";
import { getCategories, getProducts } from "@/services/products";
import { PRODUCTS_PER_PAGE } from "@/constants";

export const useProductsCatalog = ({
  currentPage,
  filter,
  categoryFilter,
  persistenceReady,
  filtersReady,
  hasStoredFavorites,
  actions,
  productsPerPage = PRODUCTS_PER_PAGE,
  onProductsLoaded,
  enabled = true,
  sortBy,
  favoriteIds,
}: UseProductsCatalogProps) => {
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const onProductsLoadedRef = useRef(onProductsLoaded);
  onProductsLoadedRef.current = onProductsLoaded;

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    getCategories()
      .then((availableCategories) => {
        if (active) setCategories(availableCategories);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar las categorías.");
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !persistenceReady || !filtersReady) return;

    let active = true;
    actions.setLoading(true);
    setError(null);

    const hasOptions = (sortBy && sortBy !== "relevance") || favoriteIds !== undefined;
    const request = hasOptions
      ? getProducts(currentPage, productsPerPage, filter?.trim(), categoryFilter, {
          ...(sortBy && sortBy !== "relevance" ? { sortBy } : {}),
          ...(favoriteIds !== undefined ? { favoriteIds } : {}),
        })
      : getProducts(currentPage, productsPerPage, filter?.trim(), categoryFilter);

    request
      .then((result) => {
        if (!active) return;
        actions.setProducts(result.data, !hasStoredFavorites);
        setTotalPages(result.pages);
        setTotalProducts(result.items);
        onProductsLoadedRef.current?.();
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los productos.");
        actions.setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    enabled,
    currentPage,
    filter,
    categoryFilter,
    persistenceReady,
    filtersReady,
    hasStoredFavorites,
    actions,
    productsPerPage,
    sortBy,
    favoriteIds,
  ]);

  return {
    categories,
    totalPages,
    totalProducts,
    error,
  };
};

