import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finalizar compra | Global Think Store",
  description: "Completá tus datos de envío y pago para confirmar tu pedido.",
};

export default function CheckoutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
