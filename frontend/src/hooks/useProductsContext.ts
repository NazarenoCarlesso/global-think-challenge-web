"use client";

import { useContext } from "react";
import { ProductsContext } from "@/context";

export const useProductsContext = () => {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error('useProductsContext debe usarse dentro de un ProductsProvider');
  }

  return context;
};
