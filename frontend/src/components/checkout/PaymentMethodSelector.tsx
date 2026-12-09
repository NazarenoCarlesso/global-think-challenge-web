import {
  CheckoutFormErrors,
  CheckoutFormState,
  PaymentMethod,
  formatCardExpiry,
  formatCardNumber,
} from "./types";

interface PaymentMethodSelectorProps {
  paymentMethod: PaymentMethod;
  onChangeMethod: (method: PaymentMethod) => void;
  form: CheckoutFormState;
  errors: CheckoutFormErrors;
  onUpdateField: (field: keyof CheckoutFormState, value: string) => void;
}

export const PaymentMethodSelector = ({
  paymentMethod,
  onChangeMethod,
  form,
  errors,
  onUpdateField,
}: PaymentMethodSelectorProps) => (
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
            onChange={() => onChangeMethod("card")}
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
                onChange={(e) => onUpdateField("cardNumber", formatCardNumber(e.target.value))}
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
                  inputMode="numeric"
                  placeholder="MM / AA"
                  value={form.cardExpiry}
                  onChange={(e) => onUpdateField("cardExpiry", formatCardExpiry(e.target.value))}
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
                  onChange={(e) => onUpdateField("cardCvc", e.target.value.replace(/\D/g, "").slice(0, 4))}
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
                onChange={(e) => onUpdateField("cardHolder", e.target.value)}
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
            onChange={() => onChangeMethod("mercadopago")}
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
            onChange={() => onChangeMethod("transfer")}
          />
          <span>
            <span className="checkout__method-title">Transferencia bancaria</span>
            <span className="checkout__method-sub">Te enviamos los datos por email</span>
          </span>
        </label>
      </div>
    </div>
  </section>
);
