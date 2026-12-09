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
}

export type ProductsDatabase = {
  products: Array<Omit<Product, "id"> & { id: number | string }>;
  categories?: ProductCategory[] | string[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const PRODUCTS_DATA_URL = process.env.NEXT_PUBLIC_PRODUCTS_DATA_URL;

let productsDatabasePromise: Promise<ProductsDatabase> | null = null;

export const getApiUrl = () => {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL en frontend/.env.local");
  }

  return API_URL.replace(/\/+$/, "");
};

export const normalizeProduct = (product: ProductsDatabase["products"][number]): Product => ({
  ...product,
  id: Number(product.id),
});

export const normalizeProducts = (products: ProductsDatabase["products"]): Product[] =>
  products.map(normalizeProduct);

export const getProductsDatabase = async (dataUrl: string) => {
  if (!productsDatabasePromise) {
    productsDatabasePromise = apiClient
      .get<ProductsDatabase>(dataUrl)
      .then(({ data }) => {
        if (!data || !Array.isArray(data.products)) {
          throw new Error("El JSON remoto no contiene una colección válida de productos.");
        }
        return data;
      })
      .catch((error: unknown) => {
        productsDatabasePromise = null;
        throw error;
      });
  }

  return productsDatabasePromise;
};
