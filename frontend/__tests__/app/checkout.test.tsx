import { fireEvent, render, screen } from "@testing-library/react";
import { DEFAULT_CONTEXT_VALUE } from "@/constants";
import { ProductsContext } from "@/context/ProductsContext";
import { CartItem, ProductContextType } from "@/interfaces";
import Checkout from "@/app/checkout/page";

jest.mock("@/services", () => ({
  createOrder: jest.fn(async (payload) => ({
    orderNumber: "GT-123456",
    email: payload.email,
    total: 1049.98,
    itemsCount: 2,
    paymentMethod: payload.paymentMethod,
  })),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

const sampleCart: CartItem[] = [
  {
    id: 1,
    titulo: "Cámara DSLR",
    descripcion: "Cámara profesional",
    precio: 799.99,
    imagen: "",
    fav: false,
    rating: 5,
    categoria: "Electrónica",
    quantity: 1,
  },
  {
    id: 2,
    titulo: "Reloj Inteligente",
    descripcion: "Smartwatch",
    precio: 249.99,
    imagen: "",
    fav: false,
    rating: 4,
    categoria: "Accesorios",
    quantity: 1,
  },
];

const renderCheckout = (overrides: Partial<ProductContextType> = {}) => {
  return render(
    <ProductsContext.Provider value={{ ...DEFAULT_CONTEXT_VALUE, ...overrides }}>
      <Checkout />
    </ProductsContext.Provider>
  );
};

describe("Checkout page", () => {
  it("shows an empty state when the cart has no items", () => {
    renderCheckout({ cart: [] });

    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar productos" })).toHaveAttribute("href", "/");
  });

  it("applies a valid discount coupon and updates the total", () => {
    renderCheckout({ cart: sampleCart });

    expect(screen.getByRole("button", { name: "Pagar $1,049.98" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Código de descuento"), {
      target: { value: "DESC10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByText("Cupón DESC10 aplicado (10% OFF).")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagar $944.98" })).toBeInTheDocument();
  });

  it("validates required fields and completes the order when valid", async () => {
    const clearCart = jest.fn();
    renderCheckout({ cart: sampleCart, clearCart });

    fireEvent.click(screen.getByRole("button", { name: "Pagar $1,049.98" }));
    expect(screen.getByText("Ingresá un email válido.")).toBeInTheDocument();
    expect(clearCart).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@correo.com" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: "García" } });
    fireEvent.change(screen.getByLabelText("Dirección"), { target: { value: "Av. Colón 123" } });
    fireEvent.change(screen.getByLabelText("Ciudad"), { target: { value: "Córdoba" } });
    fireEvent.change(screen.getByLabelText("Código postal"), { target: { value: "5000" } });
    fireEvent.click(screen.getByLabelText(/Mercado Pago/i));

    fireEvent.click(screen.getByRole("button", { name: "Pagar $1,049.98" }));

    expect(await screen.findByRole("heading", { name: "¡Compra confirmada!" })).toBeInTheDocument();
    expect(screen.getByText("ana@correo.com")).toBeInTheDocument();
    expect(clearCart).toHaveBeenCalledTimes(1);
  });

  it("auto-formats card number and expiry date inputs", () => {
    renderCheckout({ cart: sampleCart });

    const cardInput = screen.getByLabelText("Número de tarjeta");
    const expiryInput = screen.getByLabelText("Vencimiento");

    fireEvent.change(cardInput, { target: { value: "4111222233334444" } });
    fireEvent.change(expiryInput, { target: { value: "1228" } });

    expect(cardInput).toHaveValue("4111 2222 3333 4444");
    expect(expiryInput).toHaveValue("12 / 28");
  });
});
