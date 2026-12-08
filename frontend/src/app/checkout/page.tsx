"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Cart, Header } from "@/components";
import { useProductsContext } from "@/hooks/useProductsContext";
import { formatCurrency } from "@/utils";
import "./checkout.css";

type PaymentMethod = "card" | "mercadopago" | "transfer";

interface CheckoutFormState {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardHolder: string;
}

interface ConfirmedOrder {
  orderNumber: string;
  email: string;
  total: number;
  itemsCount: number;
  paymentMethod: PaymentMethod;
}

const INITIAL_FORM: CheckoutFormState = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  postalCode: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
  cardHolder: "",
};

const VALID_COUPONS: Record<string, number> = {
  DESC10: 0.1,
  GLOBAL10: 0.1,
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Tarjeta de crédito o débito",
  mercadopago: "Mercado Pago",
  transfer: "Transferencia bancaria",
};

export default function Checkout() {
  const { cart, clearCart } = useProductsContext();
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormState, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);
  const discountRate = appliedCoupon ? VALID_COUPONS[appliedCoupon] ?? 0 : 0;
  const discountAmount = subtotal * discountRate;
  const total = Math.max(0, subtotal - discountAmount);
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

  const updateField = (field: keyof CheckoutFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleApplyCoupon = () => {
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) {
      setAppliedCoupon(null);
      setCouponFeedback(null);
      return;
    }

    if (VALID_COUPONS[normalized]) {
      setAppliedCoupon(normalized);
      setCouponFeedback(`Cupón ${normalized} aplicado (10% OFF).`);
    } else {
      setAppliedCoupon(null);
      setCouponFeedback("Código inválido. Probá con DESC10.");
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof CheckoutFormState, string>> = {};

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Ingresá un email válido.";
    }
    if (!form.firstName.trim()) nextErrors.firstName = "Ingresá tu nombre.";
    if (!form.lastName.trim()) nextErrors.lastName = "Ingresá tu apellido.";
    if (!form.address.trim()) nextErrors.address = "Ingresá tu dirección.";
    if (!form.city.trim()) nextErrors.city = "Ingresá tu ciudad.";
    if (!form.postalCode.trim()) nextErrors.postalCode = "Ingresá el código postal.";

    if (paymentMethod === "card") {
      const digits = form.cardNumber.replace(/\s+/g, "");
      if (!/^\d{13,19}$/.test(digits)) {
        nextErrors.cardNumber = "Ingresá un número de tarjeta válido.";
      }
      if (!/^\d{2}\s*\/\s*\d{2}$/.test(form.cardExpiry.trim())) {
        nextErrors.cardExpiry = "Usá el formato MM / AA.";
      }
      if (!/^\d{3,4}$/.test(form.cardCvc.trim())) {
        nextErrors.cardCvc = "CVC inválido.";
      }
      if (!form.cardHolder.trim()) {
        nextErrors.cardHolder = "Ingresá el titular de la tarjeta.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cart.length === 0 || !validate()) return;

    const orderNumber = `GT-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedOrder({
      orderNumber,
      email: form.email.trim(),
      total,
      itemsCount: totalUnits,
      paymentMethod,
    });
    clearCart();
  };

  return (
    <div className="page">
      <main className="store-main">
        <Header />
        <motion.section
          className="hero"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.42, ease: "easeOut", delay: 0.08 }}
        >
          <motion.h1
            className="hero__title mid__font"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.38, ease: "easeOut", delay: 0.16 }}
          >
            Finalizar <span>compra</span>
          </motion.h1>
        </motion.section>

        <ol className="checkout-stepper" aria-label="Progreso de compra">
          <li className="checkout-stepper__step checkout-stepper__step--done">
            <span className="checkout-stepper__badge" aria-hidden="true">✓</span>
            <span>Carrito</span>
          </li>
          <li className="checkout-stepper__divider" aria-hidden="true" />
          <li
            className={`checkout-stepper__step ${
              confirmedOrder ? "checkout-stepper__step--done" : "checkout-stepper__step--active"
            }`}
          >
            <span className="checkout-stepper__badge" aria-hidden="true">
              {confirmedOrder ? "✓" : "2"}
            </span>
            <span>Datos y pago</span>
          </li>
          <li className="checkout-stepper__divider" aria-hidden="true" />
          <li
            className={`checkout-stepper__step ${
              confirmedOrder ? "checkout-stepper__step--active" : ""
            }`}
          >
            <span className="checkout-stepper__badge" aria-hidden="true">3</span>
            <span>Confirmación</span>
          </li>
        </ol>

        {confirmedOrder ? (
          <section className="checkout-state" role="status">
            <span className="checkout-state__icon" aria-hidden="true">✓</span>
            <h2>¡Compra confirmada!</h2>
            <p>
              Enviamos el comprobante y el seguimiento de tu pedido a{" "}
              <strong>{confirmedOrder.email}</strong>.
            </p>
            <div className="checkout-state__meta">
              <span><strong>Número de orden:</strong> {confirmedOrder.orderNumber}</span>
              <span><strong>Productos:</strong> {confirmedOrder.itemsCount}</span>
              <span><strong>Método de pago:</strong> {PAYMENT_LABELS[confirmedOrder.paymentMethod]}</span>
              <span><strong>Total abonado:</strong> {formatCurrency(confirmedOrder.total)}</span>
            </div>
            <Link className="checkout-state__link" href="/">
              Volver a la tienda
            </Link>
          </section>
        ) : cart.length === 0 ? (
          <section className="checkout-state" role="status">
            <span className="checkout-state__icon" aria-hidden="true">🛒</span>
            <h2>Tu carrito está vacío</h2>
            <p>Agregá productos al carrito antes de finalizar tu compra.</p>
            <Link className="checkout-state__link" href="/">
              Explorar productos
            </Link>
          </section>
        ) : (
          <form className="checkout__container" onSubmit={handleSubmit} noValidate>
            <div className="checkout__form">
              <section className="checkout__section">
                <h2 className="checkout__section-title">Contacto</h2>
                <div className="checkout__field">
                  <label htmlFor="checkout-email">Email</label>
                  <input
                    id="checkout-email"
                    type="email"
                    placeholder="nombre@correo.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <span className="checkout__error">{errors.email}</span>}
                </div>
              </section>

              <section className="checkout__section">
                <h2 className="checkout__section-title">Envío</h2>
                <div className="checkout__grid">
                  <div className="checkout__field">
                    <label htmlFor="checkout-first-name">Nombre</label>
                    <input
                      id="checkout-first-name"
                      type="text"
                      placeholder="Nombre"
                      value={form.firstName}
                      onChange={(e) => updateField("firstName", e.target.value)}
                      aria-invalid={Boolean(errors.firstName)}
                    />
                    {errors.firstName && <span className="checkout__error">{errors.firstName}</span>}
                  </div>
                  <div className="checkout__field">
                    <label htmlFor="checkout-last-name">Apellido</label>
                    <input
                      id="checkout-last-name"
                      type="text"
                      placeholder="Apellido"
                      value={form.lastName}
                      onChange={(e) => updateField("lastName", e.target.value)}
                      aria-invalid={Boolean(errors.lastName)}
                    />
                    {errors.lastName && <span className="checkout__error">{errors.lastName}</span>}
                  </div>
                </div>
                <div className="checkout__field">
                  <label htmlFor="checkout-address">Dirección</label>
                  <input
                    id="checkout-address"
                    type="text"
                    placeholder="Calle y número"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                  />
                  {errors.address && <span className="checkout__error">{errors.address}</span>}
                </div>
                <div className="checkout__grid">
                  <div className="checkout__field">
                    <label htmlFor="checkout-city">Ciudad</label>
                    <input
                      id="checkout-city"
                      type="text"
                      placeholder="Córdoba"
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      aria-invalid={Boolean(errors.city)}
                    />
                    {errors.city && <span className="checkout__error">{errors.city}</span>}
                  </div>
                  <div className="checkout__field">
                    <label htmlFor="checkout-postal">Código postal</label>
                    <input
                      id="checkout-postal"
                      type="text"
                      placeholder="5000"
                      value={form.postalCode}
                      onChange={(e) => updateField("postalCode", e.target.value)}
                      aria-invalid={Boolean(errors.postalCode)}
                    />
                    {errors.postalCode && <span className="checkout__error">{errors.postalCode}</span>}
                  </div>
                </div>
              </section>

              <section className="checkout__section">
                <h2 className="checkout__section-title">Método de pago</h2>
                <div className="checkout__methods" role="radiogroup" aria-label="Método de pago">
                  <div className={`checkout__method${paymentMethod === "card" ? " checkout__method--active" : ""}`}>
                    <label className="checkout__method-label">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={paymentMethod === "card"}
                        onChange={() => setPaymentMethod("card")}
                      />
                      <span>
                        <span className="checkout__method-title">Tarjeta de crédito o débito</span>
                        <span className="checkout__method-sub">Visa, Mastercard, American Express</span>
                      </span>
                    </label>
                    {paymentMethod === "card" && (
                      <div className="checkout__card-fields">
                        <div className="checkout__field">
                          <label htmlFor="checkout-card-number">Número de tarjeta</label>
                          <input
                            id="checkout-card-number"
                            type="text"
                            inputMode="numeric"
                            placeholder="0000 0000 0000 0000"
                            value={form.cardNumber}
                            onChange={(e) => updateField("cardNumber", e.target.value)}
                            aria-invalid={Boolean(errors.cardNumber)}
                          />
                          {errors.cardNumber && <span className="checkout__error">{errors.cardNumber}</span>}
                        </div>
                        <div className="checkout__grid">
                          <div className="checkout__field">
                            <label htmlFor="checkout-card-expiry">Vencimiento</label>
                            <input
                              id="checkout-card-expiry"
                              type="text"
                              placeholder="MM / AA"
                              value={form.cardExpiry}
                              onChange={(e) => updateField("cardExpiry", e.target.value)}
                              aria-invalid={Boolean(errors.cardExpiry)}
                            />
                            {errors.cardExpiry && <span className="checkout__error">{errors.cardExpiry}</span>}
                          </div>
                          <div className="checkout__field">
                            <label htmlFor="checkout-card-cvc">CVC</label>
                            <input
                              id="checkout-card-cvc"
                              type="text"
                              inputMode="numeric"
                              placeholder="123"
                              value={form.cardCvc}
                              onChange={(e) => updateField("cardCvc", e.target.value)}
                              aria-invalid={Boolean(errors.cardCvc)}
                            />
                            {errors.cardCvc && <span className="checkout__error">{errors.cardCvc}</span>}
                          </div>
                        </div>
                        <div className="checkout__field">
                          <label htmlFor="checkout-card-holder">Titular</label>
                          <input
                            id="checkout-card-holder"
                            type="text"
                            placeholder="Como figura en la tarjeta"
                            value={form.cardHolder}
                            onChange={(e) => updateField("cardHolder", e.target.value)}
                            aria-invalid={Boolean(errors.cardHolder)}
                          />
                          {errors.cardHolder && <span className="checkout__error">{errors.cardHolder}</span>}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`checkout__method${paymentMethod === "mercadopago" ? " checkout__method--active" : ""}`}>
                    <label className="checkout__method-label">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="mercadopago"
                        checked={paymentMethod === "mercadopago"}
                        onChange={() => setPaymentMethod("mercadopago")}
                      />
                      <span>
                        <span className="checkout__method-title">Mercado Pago</span>
                        <span className="checkout__method-sub">Pagá con tu cuenta o saldo</span>
                      </span>
                    </label>
                  </div>

                  <div className={`checkout__method${paymentMethod === "transfer" ? " checkout__method--active" : ""}`}>
                    <label className="checkout__method-label">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="transfer"
                        checked={paymentMethod === "transfer"}
                        onChange={() => setPaymentMethod("transfer")}
                      />
                      <span>
                        <span className="checkout__method-title">Transferencia bancaria</span>
                        <span className="checkout__method-sub">Te enviamos los datos por email</span>
                      </span>
                    </label>
                  </div>
                </div>
              </section>
            </div>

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
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button
                    className="checkout__coupon-btn"
                    type="button"
                    onClick={handleApplyCoupon}
                  >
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
          </form>
        )}
        <Cart />
      </main>
    </div>
  );
}
