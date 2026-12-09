interface CheckoutStepperProps {
  isConfirmed: boolean;
}

export const CheckoutStepper = ({ isConfirmed }: CheckoutStepperProps) => (
  <ol className="checkout-stepper" aria-label="Progreso de compra">
    <li className="checkout-stepper__step checkout-stepper__step--done">
      <span className="checkout-stepper__badge" aria-hidden="true">✓</span>
      <span>Carrito</span>
    </li>
    <li className="checkout-stepper__divider" aria-hidden="true" />
    <li
      className={`checkout-stepper__step ${
        isConfirmed ? "checkout-stepper__step--done" : "checkout-stepper__step--active"
      }`}
    >
      <span className="checkout-stepper__badge" aria-hidden="true">
        {isConfirmed ? "✓" : "2"}
      </span>
      <span>Datos y pago</span>
    </li>
    <li className="checkout-stepper__divider" aria-hidden="true" />
    <li
      className={`checkout-stepper__step ${
        isConfirmed ? "checkout-stepper__step--active" : ""
      }`}
    >
      <span className="checkout-stepper__badge" aria-hidden="true">3</span>
      <span>Confirmación</span>
    </li>
  </ol>
);
