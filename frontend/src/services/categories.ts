import {
  apiClient,
  getApiUrl,
  getProductsDatabase,
  normalizeProducts,
  ProductCategory,
  PRODUCTS_DATA_URL,
} from "./apiClient";

export const getCategories = async (): Promise<string[]> => {
  if (PRODUCTS_DATA_URL) {
    const database = await getProductsDatabase(PRODUCTS_DATA_URL);
    const categories =
      database.categories?.map((category) =>
        typeof category === "string" ? category : category.nombre
      ) ?? normalizeProducts(database.products).map((product) => product.categoria);
    return [...new Set(categories)].sort((a, b) => a.localeCompare(b, "es"));
  }

  const response = await apiClient.get<ProductCategory[]>(`${getApiUrl()}/categories`);
  return response.data
    .map((category) => category.nombre)
    .sort((a, b) => a.localeCompare(b, "es"));
};
