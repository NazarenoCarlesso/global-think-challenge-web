"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useProductsContext } from "@/hooks";
import { createOrder } from "@/services";
import {
  CheckoutConfirmation,
  CheckoutFormErrors,
  CheckoutFormState,
  CheckoutStepper,
  CheckoutSummary,
  ConfirmedOrder,
  PaymentMethod,
  PaymentMethodSelector,
} from "@/components/checkout";
import "./checkout.css";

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

export default function Checkout() {
  const { cart, clearCart } = useProductsContext();
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);
  const discountRate = appliedCoupon ? VALID_COUPONS[appliedCoupon] ?? 0 : 0;
  const discountAmount = subtotal * discountRate;
  const total = Math.max(0, subtotal - discountAmount);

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
    const nextErrors: CheckoutFormErrors = {};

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
      if (!/^\d{13,19}$/.test(digits)) nextErrors.cardNumber = "Ingresá un número de tarjeta válido.";
      if (!/^\d{2}\s*\/\s*\d{2}$/.test(form.cardExpiry.trim())) nextErrors.cardExpiry = "Usá el formato MM / AA.";
      if (!/^\d{3,4}$/.test(form.cardCvc.trim())) nextErrors.cardCvc = "CVC inválido.";
      if (!form.cardHolder.trim()) nextErrors.cardHolder = "Ingresá el titular de la tarjeta.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cart.length === 0 || isSubmitting || !validate()) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const order = await createOrder({
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        paymentMethod,
        couponCode: appliedCoupon ?? undefined,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });
      setConfirmedOrder(order);
      clearCart();
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "No se pudo procesar tu pedido. Intentá nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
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

      <CheckoutStepper isConfirmed={Boolean(confirmedOrder)} />

      {confirmedOrder ? (
        <CheckoutConfirmation order={confirmedOrder} />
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

            <PaymentMethodSelector
              paymentMethod={paymentMethod}
              onChangeMethod={setPaymentMethod}
              form={form}
              errors={errors}
              onUpdateField={updateField}
            />
            {submitError && (
              <p className="checkout__error" role="alert">
                {submitError}
              </p>
            )}
          </div>

          <CheckoutSummary
            cart={cart}
            subtotal={subtotal}
            discountAmount={discountAmount}
            appliedCoupon={appliedCoupon}
            total={total}
            couponInput={couponInput}
            couponFeedback={couponFeedback}
            onCouponInputChange={setCouponInput}
            onApplyCoupon={handleApplyCoupon}
          />
        </form>
      )}
    </>
  );
}
