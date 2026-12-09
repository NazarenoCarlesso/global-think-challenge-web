export type PaymentMethod = "card" | "mercadopago" | "transfer";

export interface CheckoutFormState {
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

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormState, string>>;

export interface ConfirmedOrder {
  orderNumber: string;
  email: string;
  total: number;
  itemsCount: number;
  paymentMethod: PaymentMethod;
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Tarjeta de crédito o débito",
  mercadopago: "Mercado Pago",
  transfer: "Transferencia bancaria",
};

export const formatCardNumber = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
};

export const formatCardExpiry = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
};
