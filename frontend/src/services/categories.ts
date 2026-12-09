import { apiClient, getApiUrl, ProductCategory } from "./apiClient";

export const getCategories = async (): Promise<string[]> => {
  const response = await apiClient.get<ProductCategory[]>(`${getApiUrl()}/categories`);
  return response.data
    .map((category) => category.nombre)
    .sort((a, b) => a.localeCompare(b, "es"));
};
