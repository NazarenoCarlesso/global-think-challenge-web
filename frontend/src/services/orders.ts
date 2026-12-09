import { apiClient, getApiErrorMessage, getApiUrl } from "./apiClient";
import type { ConfirmedOrder, PaymentMethod } from "@/components/checkout/types";

export interface CreateOrderRequest {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  items: Array<{
    productId: number;
    quantity: number;
  }>;
}

export const createOrder = async (payload: CreateOrderRequest): Promise<ConfirmedOrder> => {
  try {
    const response = await apiClient.post<ConfirmedOrder>(`${getApiUrl()}/orders`, payload);
    return response.data;
  } catch (error: unknown) {
    throw new Error(getApiErrorMessage(error, "No se pudo procesar tu pedido. Intentá nuevamente."));
  }
};

export const getOrderByNumber = async (orderNumber: string) => {
  try {
    const response = await apiClient.get(`${getApiUrl()}/orders/${encodeURIComponent(orderNumber)}`);
    return response.data;
  } catch (error: unknown) {
    throw new Error(getApiErrorMessage(error, "No se pudo consultar el pedido."));
  }
};
