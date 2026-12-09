import { z } from "zod";

export const productsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(8),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  sortBy: z.enum(["relevance", "price-asc", "price-desc", "rating-desc"]).default("relevance"),
  ids: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      if (!value) return undefined;
      return value
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => Number.isInteger(id) && id > 0);
    }),
});

export const productIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createOrderSchema = z.object({
  email: z.string().trim().email("Email inválido."),
  firstName: z.string().trim().min(1, "Nombre requerido."),
  lastName: z.string().trim().min(1, "Apellido requerido."),
  address: z.string().trim().min(1, "Dirección requerida."),
  city: z.string().trim().min(1, "Ciudad requerida."),
  postalCode: z.string().trim().min(1, "Código postal requerido."),
  paymentMethod: z.enum(["card", "mercadopago", "transfer"]),
  couponCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "El pedido debe contener al menos un producto."),
});

export type ProductsQuery = z.infer<typeof productsQuerySchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
