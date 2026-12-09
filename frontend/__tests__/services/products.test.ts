import type { Product } from "@/interfaces";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    isAxiosError: jest.fn(
      (error: unknown) =>
        typeof error === "object" && error !== null && "isAxiosError" in error
    ),
  },
}));

const remoteProducts: Product[] = Array.from({ length: 10 }, (_, index) => ({
  id: index + 1,
  titulo: index === 8 ? "Sony Cámara" : `Producto ${index + 1}`,
  descripcion: `Descripción ${index + 1}`,
  precio: (index + 1) * 10,
  imagen: "",
  fav: false,
  rating: 4,
  categoria: index % 2 === 0 ? "Electrónica" : "Accesorios",
}));

describe("products and categories services", () => {
  const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;

  afterEach(() => {
    if (originalApiUrl === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
    }
    jest.resetModules();
  });

  it("fetches a product by ID and normalizes its numeric ID", async () => {
    jest.resetModules();
    process.env.NEXT_PUBLIC_API_URL = "https://example.test/api/";

    const [{ default: axios }, { getProductById }] = await Promise.all([
      import("axios"),
      import("@/services/products"),
    ]);

    jest.mocked(axios.get).mockResolvedValue({
      data: { ...remoteProducts[8], id: "9" },
    } as Awaited<ReturnType<typeof axios.get>>);

    await expect(getProductById("9")).resolves.toEqual(remoteProducts[8]);
    expect(axios.get).toHaveBeenCalledWith("https://example.test/api/products/9");
  });

  it("returns null when the API responds with 404", async () => {
    jest.resetModules();
    process.env.NEXT_PUBLIC_API_URL = "https://example.test/api";

    const [{ default: axios }, { getProductById }] = await Promise.all([
      import("axios"),
      import("@/services/products"),
    ]);

    jest.mocked(axios.get).mockRejectedValue({
      isAxiosError: true,
      response: { status: 404 },
    });

    await expect(getProductById(999)).resolves.toBeNull();
  });

  it("loads categories and paginated products with query params", async () => {
    jest.resetModules();
    process.env.NEXT_PUBLIC_API_URL = "https://example.test/api";

    const [{ default: axios }, { getCategories, getProducts }] = await Promise.all([
      import("axios"),
      import("@/services/products"),
    ]);

    jest.mocked(axios.get).mockResolvedValueOnce({
      data: [
        { id: 1, nombre: "Electrónica" },
        { id: 2, nombre: "Accesorios" },
      ],
    } as Awaited<ReturnType<typeof axios.get>>);

    await expect(getCategories()).resolves.toEqual(["Accesorios", "Electrónica"]);

    jest.mocked(axios.get).mockResolvedValueOnce({
      data: {
        first: 1,
        prev: null,
        next: null,
        last: 1,
        pages: 1,
        items: 1,
        data: [{ ...remoteProducts[8], id: "9" }],
      },
    } as Awaited<ReturnType<typeof axios.get>>);

    const result = await getProducts(1, 8, "Sony", "Electrónica", { sortBy: "price-asc" });
    expect(result.data).toEqual([remoteProducts[8]]);
    expect(axios.get).toHaveBeenNthCalledWith(1, "https://example.test/api/categories");
    expect(axios.get).toHaveBeenNthCalledWith(2, "https://example.test/api/products", {
      params: {
        page: 1,
        perPage: 8,
        search: "Sony",
        category: "Electrónica",
        sortBy: "price-asc",
      },
    });
  });

  it("returns null for invalid product IDs without making a request", async () => {
    jest.resetModules();
    process.env.NEXT_PUBLIC_API_URL = "https://example.test/api";

    const [{ default: axios }, { getProductById }] = await Promise.all([
      import("axios"),
      import("@/services/products"),
    ]);

    await expect(getProductById("abc")).resolves.toBeNull();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it("reports missing API configuration", async () => {
    jest.resetModules();
    delete process.env.NEXT_PUBLIC_API_URL;

    const { getCategories } = await import("@/services/products");

    await expect(getCategories()).rejects.toThrow(
      "Falta configurar NEXT_PUBLIC_API_URL en frontend/.env.local"
    );
  });
});
