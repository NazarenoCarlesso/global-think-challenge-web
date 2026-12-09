import axios from "axios";
import { Product, ProductSortOption } from "@/interfaces";

export interface GetProductsOptions {
  sortBy?: ProductSortOption;
  favoriteIds?: number[];
}

export interface PaginatedProducts {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: Array<Omit<Product, "id"> & { id: number | string }>;
}

export interface ProductCategory {
  id: number | string;
  nombre: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PRODUCTS_DATA_URL = process.env.NEXT_PUBLIC_PRODUCTS_DATA_URL;
type ProductsDatabase = {
  products: Array<Omit<Product, "id"> & { id: number | string }>;
  categories?: ProductCategory[] | string[];
};

let productsDatabasePromise: Promise<ProductsDatabase> | null = null;

const getApiUrl = () => {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL en frontend/.env.local");
  }

  return API_URL.replace(/\/+$/, "");
};

const normalizeProducts = (products: ProductsDatabase["products"]): Product[] => (
  products.map((product) => ({
    ...product,
    id: Number(product.id),
  }))
);

const normalizeProduct = (product: ProductsDatabase["products"][number]): Product => ({
  ...product,
  id: Number(product.id),
});

const getProductsDatabase = async (dataUrl: string) => {
  if (!productsDatabasePromise) {
    productsDatabasePromise = axios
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

export const getCategories = async () => {
  if (PRODUCTS_DATA_URL) {
    const database = await getProductsDatabase(PRODUCTS_DATA_URL);
    const categories = database.categories?.map((category) => (
      typeof category === "string" ? category : category.nombre
    )) ?? normalizeProducts(database.products).map((product) => product.categoria);
    return [...new Set(categories)].sort((a, b) => a.localeCompare(b, "es"));
  }

  const response = await axios.get<ProductCategory[]>(`${getApiUrl()}/categories`);
  return response.data
    .map((category) => category.nombre)
    .sort((a, b) => a.localeCompare(b, "es"));
};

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
      const matchesSearch = !search
        || product.titulo.toLocaleLowerCase("es").includes(search.toLocaleLowerCase("es"));
      const matchesCategory = !category || product.categoria === category;
      const matchesFavorite = !favoriteSet || favoriteSet.has(product.id);
      return matchesSearch && matchesCategory && matchesFavorite;
    });

    const sortedProducts = sortProductsList(filteredProducts, sortBy);
    return paginateProductsList(sortedProducts, page, perPage);
  }

  const sortParam = getJsonServerSortParam(sortBy);

  if (favoriteIds) {
    const response = await axios.get<ProductsDatabase["products"]>(`${getApiUrl()}/products`, {
      params: {
        ...(search ? { "titulo:contains": search } : {}),
        ...(category ? { categoria: category } : {}),
        ...(sortParam ? { _sort: sortParam } : {}),
      },
    });
    const favoriteSet = new Set(favoriteIds);
    const filtered = normalizeProducts(response.data).filter((product) => favoriteSet.has(product.id));
    const sorted = sortProductsList(filtered, sortBy);
    return paginateProductsList(sorted, page, perPage);
  }

  const response = await axios.get<PaginatedProducts>(`${getApiUrl()}/products`, {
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
    data: response.data.data.map((product) => ({
      ...product,
      id: Number(product.id),
    })),
  };
}

export const getProductById = async (id: string | number): Promise<Product | null> => {
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) return null;

  if (PRODUCTS_DATA_URL) {
    const database = await getProductsDatabase(PRODUCTS_DATA_URL);
    const product = database.products.find((item) => Number(item.id) === productId);
    return product ? normalizeProduct(product) : null;
  }

  try {
    const response = await axios.get<ProductsDatabase["products"][number]>(
      `${getApiUrl()}/products/${productId}`
    );
    return normalizeProduct(response.data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};