"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ProductsLoading } from "./ProductsLoading";
import { ProductsEmpty } from "./ProductsEmpty";
import { ProductCard } from "./ProductCard";
import "./Catalog.css";
import { useProductsContext } from "@/hooks";

export const ProductsList = () => {
  const {
    products,
    loading,
    hasLoadedProducts,
    favorites,
    toggleFavorite,
    clearFilters,
    currentPage,
    totalPages,
    error,
    nextPage,
    prevPage,
  } = useProductsContext();
  const hasPlayedInitialListAnimation = useRef(false);
  const shouldAnimateInitialList = hasLoadedProducts && !hasPlayedInitialListAnimation.current;

  useEffect(() => {
    if (hasLoadedProducts) hasPlayedInitialListAnimation.current = true;
  }, [hasLoadedProducts]);

  if (loading && !hasLoadedProducts) {
    return <ProductsLoading />;
  }

  if (error) {
    return (
      <section className="products" role="alert">
        <p>No se pudieron cargar los productos: {error}</p>
      </section>
    );
  }

  return (
    <div className="products" aria-busy={loading}>
      {!products || !products.length ? (
        <ProductsEmpty onClear={clearFilters} />
      ) : (
        <>
          <motion.ul
            className="grid"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.045 } },
            }}
            initial={shouldAnimateInitialList ? "hidden" : false}
            animate="visible"
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </motion.ul>
          {totalPages > 1 && (
            <nav aria-label="Paginación de productos" className="pagination">
              <motion.button
                className="chip pagination__button"
                type="button"
                onClick={() => prevPage()}
                disabled={currentPage === 1}
                whileTap={{ scale: 0.96 }}
              >
                Anterior
              </motion.button>
              <span className="pagination__status" aria-live="polite">
                Página {currentPage} de {totalPages}
              </span>
              <motion.button
                className="chip pagination__button"
                type="button"
                onClick={() => nextPage()}
                disabled={currentPage === totalPages}
                whileTap={{ scale: 0.96 }}
              >
                Siguiente
              </motion.button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};
