import crypto from "node:crypto";
import { PaymentMethod } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import type { CreateOrderInput } from "../validators/schemas";

const PAYMENT_METHOD_MAP: Record<CreateOrderInput["paymentMethod"], PaymentMethod> = {
  card: PaymentMethod.CARD,
  mercadopago: PaymentMethod.MERCADOPAGO,
  transfer: PaymentMethod.TRANSFER,
};

const generateOrderNumber = () =>
  `GT-${crypto.randomInt(100000, 999999)}`;

export const createOrder = async (input: CreateOrderInput) => {
  return prisma.$transaction(async (tx) => {
    const productIds = [...new Set(input.items.map((item) => item.productId))];
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    const orderItemsData: Array<{ productId: number; quantity: number; unitPrice: number }> = [];

    for (const item of input.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new AppError(404, `Producto #${item.productId} no encontrado.`);
      }
      if (product.stock < item.quantity) {
        throw new AppError(
          409,
          `Stock insuficiente para "${product.title}". Disponible: ${product.stock}.`
        );
      }

      const unitPrice = Number(product.price);
      subtotal += unitPrice * item.quantity;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice,
      });

      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    let discount = 0;
    let appliedCouponCode: string | null = null;

    if (input.couponCode) {
      const normalized = input.couponCode.toUpperCase();
      const coupon = await tx.coupon.findUnique({ where: { code: normalized } });
      if (coupon && coupon.active) {
        discount = Number(((subtotal * coupon.discountPercent) / 100).toFixed(2));
        appliedCouponCode = coupon.code;
      }
    }

    const total = Number(Math.max(0, subtotal - discount).toFixed(2));
    const orderNumber = generateOrderNumber();

    const order = await tx.order.create({
      data: {
        orderNumber,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        address: input.address,
        city: input.city,
        postalCode: input.postalCode,
        paymentMethod: PAYMENT_METHOD_MAP[input.paymentMethod],
        couponCode: appliedCouponCode,
        subtotal: Number(subtotal.toFixed(2)),
        discount,
        total,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true } },
          },
        },
      },
    });

    return {
      orderNumber: order.orderNumber,
      email: order.email,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      total: Number(order.total),
      status: order.status,
      paymentMethod: input.paymentMethod,
      itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      createdAt: order.createdAt,
    };
  });
};

export const findOrderByNumber = async (orderNumber: string) => {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: { select: { id: true, title: true, imageUrl: true } },
        },
      },
    },
  });

  if (!order) return null;

  return {
    orderNumber: order.orderNumber,
    email: order.email,
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    total: Number(order.total),
    status: order.status,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      productId: item.productId,
      title: item.product.title,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    })),
  };
};
