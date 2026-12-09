import axios from "axios";
import { Product } from "@/interfaces";

export const API_TIMEOUT_MS = 10_000;

export const apiClient =
  typeof axios.create === "function"
    ? axios.create({ timeout: API_TIMEOUT_MS })
    : axios;

export interface ProductCategory {
  id: number | string;
  nombre: string;
  slug?: string;
}

export const getApiUrl = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL en frontend/.env.local");
  }

  return apiUrl.replace(/\/+$/, "");
};

export const normalizeProduct = (
  product: Omit<Product, "id"> & { id: number | string }
): Product => ({
  ...product,
  id: Number(product.id),
});

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error) && typeof error.response?.data?.error === "string") {
    return error.response.data.error;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};
