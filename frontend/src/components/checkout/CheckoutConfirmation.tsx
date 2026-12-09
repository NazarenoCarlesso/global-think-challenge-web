import Link from "next/link";
import { formatCurrency } from "@/utils";
import { ConfirmedOrder, PAYMENT_LABELS } from "./types";

interface CheckoutConfirmationProps {
  order: ConfirmedOrder;
}

export const CheckoutConfirmation = ({ order }: CheckoutConfirmationProps) => (
  <section className="checkout-state" role="status">
    <span className="checkout-state__icon" aria-hidden="true">✓</span>
    <h2>¡Compra confirmada!</h2>
    <p>
      Enviamos el comprobante y el seguimiento de tu pedido a{" "}
      <strong>{order.email}</strong>.
    </p>
    <div className="checkout-state__meta">
      <span><strong>Número de orden:</strong> {order.orderNumber}</span>
      <span><strong>Productos:</strong> {order.itemsCount}</span>
      <span><strong>Método de pago:</strong> {PAYMENT_LABELS[order.paymentMethod]}</span>
      <span><strong>Total abonado:</strong> {formatCurrency(order.total)}</span>
    </div>
    <Link className="checkout-state__link" href="/">
      Volver a la tienda
    </Link>
  </section>
);
