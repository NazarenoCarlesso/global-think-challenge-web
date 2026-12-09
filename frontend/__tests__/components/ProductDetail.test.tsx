import { fireEvent, render, screen } from "@testing-library/react";
import { DEFAULT_CONTEXT_VALUE } from "@/constants";
import { ProductsContext } from "@/context/ProductsContext";
import { Product } from "@/interfaces";
import { ProductDetail } from "@/components/products/ProductDetail";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

const product: Product = {
  id: 9,
  titulo: "Sony Cámara",
  descripcion: "Descripción de la cámara",
  precio: 90,
  imagen: "",
  fav: false,
  rating: 4,
  categoria: "Electrónica",
};

describe("ProductDetail", () => {
  beforeEach(() => {
    mockPush.mockReset();
  });

  it("renders the product details received from the server", () => {
    render(
      <ProductsContext.Provider value={{ ...DEFAULT_CONTEXT_VALUE, products: [] }}>
        <ProductDetail product={product} />
      </ProductsContext.Provider>
    );

    expect(screen.getByRole("heading", { name: "Sony Cámara" })).toBeInTheDocument();
    expect(screen.getByText("Descripción de la cámara")).toBeInTheDocument();
    expect(screen.getByText("$90.00")).toBeInTheDocument();
  });

  it("renders the product image when the product has an image URL", () => {
    render(
      <ProductsContext.Provider value={DEFAULT_CONTEXT_VALUE}>
        <ProductDetail product={{ ...product, imagen: "/camera.jpg" }} />
      </ProductsContext.Provider>
    );

    expect(screen.getByRole("img", { name: "Sony Cámara" })).toHaveAttribute(
      "src",
      "/camera.jpg"
    );
  });

  it("adds the product to the cart when buying", () => {
    const addToCart = jest.fn();
    render(
      <ProductsContext.Provider value={{ ...DEFAULT_CONTEXT_VALUE, addToCart }}>
        <ProductDetail product={product} />
      </ProductsContext.Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Comprar" }));

    expect(addToCart).toHaveBeenCalledWith(product);
  });

  it("returns to the listing without clearing its filters", () => {
    const clearFilters = jest.fn();
    render(
      <ProductsContext.Provider
        value={{
          ...DEFAULT_CONTEXT_VALUE,
          filter: "Sony",
          categoryFilter: "Electrónica",
          currentPage: 2,
          clearFilters,
        }}
      >
        <ProductDetail product={product} />
      </ProductsContext.Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Volver" }));

    expect(mockPush).toHaveBeenCalledWith("/");
    expect(clearFilters).not.toHaveBeenCalled();
  });
});
