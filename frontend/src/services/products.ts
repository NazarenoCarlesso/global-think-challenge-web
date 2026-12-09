import axios from "axios";
import { Product, ProductSortOption } from "@/interfaces";
import { apiClient, getApiUrl, normalizeProduct } from "./apiClient";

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
    return { first: null, prev: null, next: null, last: 0, pages: 0, items: 0, data: [] };
  }

  const response = await apiClient.get<PaginatedProducts>(`${getApiUrl()}/products`, {
    params: {
      page,
      perPage,
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(sortBy && sortBy !== "relevance" ? { sortBy } : {}),
      ...(favoriteIds ? { ids: favoriteIds.join(",") } : {}),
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

  try {
    const response = await apiClient.get<Omit<Product, "id"> & { id: number | string }>(
      `${getApiUrl()}/products/${productId}`
    );
    return normalizeProduct(response.data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};
