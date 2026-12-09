import axios from "axios";
import { Product, ProductSortOption } from "@/interfaces";
import {
  apiClient,
  getApiUrl,
  getProductsDatabase,
  normalizeProduct,
  normalizeProducts,
  PRODUCTS_DATA_URL,
  ProductsDatabase,
} from "./apiClient";

export { getCategories } from "./categories";
export type { ProductCategory } from "./apiClient";

export interface GetProductsOptions {
  sortBy?: ProductSortOption;
  favoriteIds?: number[];
}

export interface PaginatedProducts {
  first: number | null;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: Array<Omit<Product, "id"> & { id: number | string }>;
}

const sortProductsList = (products: Product[], sortBy?: ProductSortOption): Product[] => {
  if (!sortBy || sortBy === "relevance") return products;

  return [...products].sort((a, b) => {
    if (sortBy === "price-asc") return a.precio - b.precio;
    if (sortBy === "price-desc") return b.precio - a.precio;
    return b.rating - a.rating;
  });
};

const paginateProductsList = (products: Product[], page: number, perPage: number) => {
  const pages = Math.ceil(products.length / perPage);
  const normalizedPage = Math.max(1, Math.min(page, pages || 1));
  const start = (normalizedPage - 1) * perPage;

  return {
    first: pages ? 1 : null,
    prev: normalizedPage > 1 ? normalizedPage - 1 : null,
    next: normalizedPage < pages ? normalizedPage + 1 : null,
    last: pages,
    pages,
    items: products.length,
    data: products.slice(start, start + perPage),
  };
};

const getJsonServerSortParam = (sortBy?: ProductSortOption): string | undefined => {
  if (sortBy === "price-asc") return "precio";
  if (sortBy === "price-desc") return "-precio";
  if (sortBy === "rating-desc") return "-rating";
  return undefined;
};

export const getProducts = async (
  page: number,
  perPage: number,
  search?: string,
  category?: string,
  options?: GetProductsOptions
) => {
  const sortBy = options?.sortBy;
  const favoriteIds = options?.favoriteIds;

  if (favoriteIds && favoriteIds.length === 0) {
    return paginateProductsList([], page, perPage);
  }

  if (PRODUCTS_DATA_URL) {
    const database = await getProductsDatabase(PRODUCTS_DATA_URL);
    const favoriteSet = favoriteIds ? new Set(favoriteIds) : null;
    const filteredProducts = normalizeProducts(database.products).filter((product) => {
      const matchesSearch =
        !search ||
        product.titulo.toLocaleLowerCase("es").includes(search.toLocaleLowerCase("es"));
      const matchesCategory = !category || product.categoria === category;
      const matchesFavorite = !favoriteSet || favoriteSet.has(product.id);
      return matchesSearch && matchesCategory && matchesFavorite;
    });

    const sortedProducts = sortProductsList(filteredProducts, sortBy);
    return paginateProductsList(sortedProducts, page, perPage);
  }

  const sortParam = getJsonServerSortParam(sortBy);

  if (favoriteIds) {
    const response = await apiClient.get<ProductsDatabase["products"]>(`${getApiUrl()}/products`, {
      params: {
        ...(search ? { "titulo:contains": search } : {}),
        ...(category ? { categoria: category } : {}),
        ...(sortParam ? { _sort: sortParam } : {}),
      },
    });
    const favoriteSet = new Set(favoriteIds);
    const filtered = normalizeProducts(response.data).filter((product) =>
      favoriteSet.has(product.id)
    );
    const sorted = sortProductsList(filtered, sortBy);
    return paginateProductsList(sorted, page, perPage);
  }

  const response = await apiClient.get<PaginatedProducts>(`${getApiUrl()}/products`, {
    params: {
      _page: page,
      _per_page: perPage,
      ...(search ? { "titulo:contains": search } : {}),
      ...(category ? { categoria: category } : {}),
      ...(sortParam ? { _sort: sortParam } : {}),
    },
  });

  return {
    ...response.data,
    data: response.data.data.map(normalizeProduct),
  };
};

export const getProductById = async (id: string | number): Promise<Product | null> => {
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) return null;

  if (PRODUCTS_DATA_URL) {
    const database = await getProductsDatabase(PRODUCTS_DATA_URL);
    const product = database.products.find((item) => Number(item.id) === productId);
    return product ? normalizeProduct(product) : null;
  }

  try {
    const response = await apiClient.get<ProductsDatabase["products"][number]>(
      `${getApiUrl()}/products/${productId}`
    );
    return normalizeProduct(response.data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};
