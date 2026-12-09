import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProductsProvider } from "@/context/ProductsContext";
import { useProductsContext } from "@/hooks/useProductsContext";
import { ProductsList } from "@/components/products/ProductsList";
import { SearchBar } from "@/components/products/SearchBar";
import { Product } from "@/interfaces";
import { getCategories, getProducts, GetProductsOptions } from "@/services/products";

let mockPathname = "/";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => mockPathname,
}));

jest.mock("@/services/products", () => ({
  getCategories: jest.fn(),
  getProducts: jest.fn(),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

const mockGetProducts = jest.mocked(getProducts);
const mockGetCategories = jest.mocked(getCategories);

const catalog: Product[] = [
  { id: 1, titulo: "Producto Caro", descripcion: "Desc", precio: 900, imagen: "", fav: false, rating: 3, categoria: "Electrónica" },
  { id: 2, titulo: "Producto Barato", descripcion: "Desc", precio: 50, imagen: "", fav: false, rating: 5, categoria: "Accesorios" },
  { id: 3, titulo: "Producto Favorito Lejano", descripcion: "Desc", precio: 300, imagen: "", fav: false, rating: 4, categoria: "Computadoras" },
];

const mockApi = (
  page: number,
  perPage: number,
  _search?: string,
  _category?: string,
  options?: GetProductsOptions
) => {
  let items = [...catalog];

  if (options?.favoriteIds) {
    const favSet = new Set(options.favoriteIds);
    items = items.filter((p) => favSet.has(p.id));
  }

  if (options?.sortBy === "price-asc") {
    items.sort((a, b) => a.precio - b.precio);
  } else if (options?.sortBy === "price-desc") {
    items.sort((a, b) => b.precio - a.precio);
  } else if (options?.sortBy === "rating-desc") {
    items.sort((a, b) => b.rating - a.rating);
  }

  const pages = Math.ceil(items.length / perPage);
  const start = (page - 1) * perPage;

  return Promise.resolve({
    first: pages ? 1 : null,
    prev: page > 1 ? page - 1 : null,
    next: page < pages ? page + 1 : null,
    last: pages,
    pages,
    items: items.length,
    data: items.slice(start, start + perPage),
  });
};

const CartProbe = () => {
  const { cart, clearCart } = useProductsContext();
  return (
    <div>
      <span data-testid="cart-size">{cart.length}</span>
      <button type="button" onClick={clearCart}>
        Vaciar
      </button>
    </div>
  );
};

describe("Catalog sorting, favorites filter, and route-gated persistence", () => {
  beforeEach(() => {
    mockPathname = "/";
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
    mockGetCategories.mockReset();
    mockGetProducts.mockReset();
    mockGetCategories.mockResolvedValue(["Accesorios", "Computadoras", "Electrónica"]);
    mockGetProducts.mockImplementation(mockApi);
  });

  it("requests sorted products across the full catalog when sort option changes", async () => {
    render(
      <ProductsProvider>
        <SearchBar />
        <ProductsList />
      </ProductsProvider>
    );

    await screen.findByRole("link", { name: "Producto Caro" });

    fireEvent.change(screen.getByLabelText("Ordenar productos"), {
      target: { value: "price-asc" },
    });

    await waitFor(() => {
      expect(mockGetProducts).toHaveBeenLastCalledWith(1, 8, undefined, undefined, {
        sortBy: "price-asc",
      });
    });

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveTextContent("Producto Barato");
    expect(links[2]).toHaveTextContent("Producto Caro");
  });

  it("filters favorites across the full catalog when toggling onlyFavorites", async () => {
    window.localStorage.setItem(
      "global-think-store",
      JSON.stringify({ favorites: [3], cart: [] })
    );

    render(
      <ProductsProvider>
        <SearchBar />
        <ProductsList />
      </ProductsProvider>
    );

    await screen.findByRole("link", { name: "Producto Caro" });

    fireEvent.click(screen.getByRole("button", { name: "♥ Favoritos" }));

    await waitFor(() => {
      expect(mockGetProducts).toHaveBeenLastCalledWith(1, 8, undefined, undefined, {
        favoriteIds: [3],
      });
    });

    expect(screen.getByRole("link", { name: "Producto Favorito Lejano" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Producto Caro" })).not.toBeInTheDocument();
  });

  it("skips catalog fetches on /checkout and still persists clearCart to localStorage", async () => {
    mockPathname = "/checkout";
    window.history.replaceState({}, "", "/checkout");
    window.localStorage.setItem(
      "global-think-store",
      JSON.stringify({
        favorites: [],
        cart: [{ ...catalog[0], quantity: 1 }],
      })
    );

    render(
      <ProductsProvider>
        <CartProbe />
      </ProductsProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("cart-size")).toHaveTextContent("1");
    });

    expect(mockGetProducts).not.toHaveBeenCalled();
    expect(mockGetCategories).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/checkout");
    expect(window.location.search).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Vaciar" }));

    await waitFor(() => {
      expect(screen.getByTestId("cart-size")).toHaveTextContent("0");
      expect(JSON.parse(window.localStorage.getItem("global-think-store") ?? "{}").cart).toEqual([]);
    });
  });
});
