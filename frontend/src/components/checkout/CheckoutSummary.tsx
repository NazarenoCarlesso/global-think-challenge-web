import Image from "next/image";
import { CartItem } from "@/interfaces";
import { formatCurrency } from "@/utils";

interface CheckoutSummaryProps {
  cart: CartItem[];
  subtotal: number;
  discountAmount: number;
  appliedCoupon: string | null;
  total: number;
  couponInput: string;
  couponFeedback: string | null;
  onCouponInputChange: (value: string) => void;
  onApplyCoupon: () => void;
}

export const CheckoutSummary = ({
  cart,
  subtotal,
  discountAmount,
  appliedCoupon,
  total,
  couponInput,
  couponFeedback,
  onCouponInputChange,
  onApplyCoupon,
}: CheckoutSummaryProps) => (
  <aside className="checkout__summary checkout__section" aria-label="Resumen del pedido">
    <h2 className="checkout__section-title">Resumen del pedido</h2>
    <ul className="checkout__items">
      {cart.map((item, index) => (
        <li className="checkout__item" key={item.id}>
          <div className="checkout__item-thumb">
            {item.imagen ? (
              <Image src={item.imagen} alt={item.titulo} width={52} height={52} />
            ) : (
              <div
                className={`checkout__item-tile${index % 2 === 1 ? " checkout__item-tile--alt" : ""}`}
                role="img"
                aria-label={item.titulo}
              />
            )}
          </div>
          <div className="checkout__item-info">
            <p className="checkout__item-title">{item.titulo}</p>
            <p className="checkout__item-qty">Cantidad: {item.quantity}</p>
          </div>
          <span className="checkout__item-price">
            {formatCurrency(item.precio * item.quantity)}
          </span>
        </li>
      ))}
    </ul>

    <div className="checkout__coupon checkout__field">
      <label htmlFor="checkout-coupon">Código de descuento</label>
      <div className="checkout__coupon-row">
        <input
          id="checkout-coupon"
          type="text"
          placeholder="Ingresá tu código"
          value={couponInput}
          onChange={(e) => onCouponInputChange(e.target.value)}
        />
        <button className="checkout__coupon-btn" type="button" onClick={onApplyCoupon}>
          Aplicar
        </button>
      </div>
      {couponFeedback && (
        <p className="checkout__coupon-feedback" role="status">
          {couponFeedback}
        </p>
      )}
    </div>

    <div className="checkout__totals">
      <div className="checkout__totals-row">
        <span>Subtotal</span>
        <strong>{formatCurrency(subtotal)}</strong>
      </div>
      {discountAmount > 0 && (
        <div className="checkout__totals-row">
          <span>Descuento ({appliedCoupon})</span>
          <strong className="checkout__totals-free">-{formatCurrency(discountAmount)}</strong>
        </div>
      )}
      <div className="checkout__totals-row">
        <span>Envío</span>
        <strong className="checkout__totals-free">Gratis</strong>
      </div>
    </div>

    <div className="checkout__totals-grand">
      <span>Total</span>
      <strong>{formatCurrency(total)}</strong>
    </div>

    <button className="checkout__pay-btn" type="submit">
      Pagar {formatCurrency(total)}
    </button>
    <p className="checkout__security">🔒 Pago seguro y encriptado</p>
  </aside>
);
