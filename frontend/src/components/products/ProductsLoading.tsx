import { PRODUCTS_PER_PAGE } from "@/constants";

export const ProductsLoading = () => {
  return (
    <div className="products" role="status" aria-busy="true" aria-label="Cargando productos">
      <ul className="grid">
        {Array.from({ length: PRODUCTS_PER_PAGE }, (_, index) => (
          <li key={index} className="card animated-bg" />
        ))}
      </ul>
    </div>
  );
};
