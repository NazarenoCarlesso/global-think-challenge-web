import request from "supertest";

const mockPrisma = {
  $queryRaw: jest.fn(),
  $transaction: jest.fn(),
  category: {
    findMany: jest.fn(),
  },
  product: {
    count: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  coupon: {
    findUnique: jest.fn(),
  },
  order: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
};

jest.mock("../src/config/prisma", () => ({
  prisma: mockPrisma,
}));

import { createApp } from "../src/app";

const app = createApp();

describe("Global Think Store API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("GET /api/health returns 200 when database responds", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "connected" });
  });

  it("GET /api/categories returns sorted categories", async () => {
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 1, name: "Accesorios", slug: "accesorios" },
      { id: 2, name: "Electrónica", slug: "electronica" },
    ]);

    const response = await request(app).get("/api/categories");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { id: 1, nombre: "Accesorios", slug: "accesorios" },
      { id: 2, nombre: "Electrónica", slug: "electronica" },
    ]);
  });

  it("GET /api/products returns paginated products", async () => {
    mockPrisma.product.count.mockResolvedValue(1);
    mockPrisma.product.findMany.mockResolvedValue([
      {
        id: 1,
        title: "Canon EOS R7",
        description: "Cámara mirrorless",
        price: 1499.99,
        imageUrl: "",
        rating: 5,
        stock: 10,
        category: { name: "Electrónica" },
      },
    ]);

    const response = await request(app).get("/api/products?page=1&perPage=8&sortBy=price-asc");

    expect(response.status).toBe(200);
    expect(response.body.items).toBe(1);
    expect(response.body.pages).toBe(1);
    expect(response.body.data[0]).toMatchObject({
      id: 1,
      titulo: "Canon EOS R7",
      precio: 1499.99,
      categoria: "Electrónica",
      stock: 10,
    });
  });

  it("GET /api/products/:id returns 404 when product does not exist", async () => {
    mockPrisma.product.findUnique.mockResolvedValue(null);

    const response = await request(app).get("/api/products/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Producto no encontrado." });
  });

  it("POST /api/orders validates payload and returns 400 on invalid input", async () => {
    const response = await request(app).post("/api/orders").send({
      email: "correo-invalido",
      items: [],
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Datos de entrada inválidos.");
  });

  it("POST /api/orders creates an order with ACID stock decrement and coupon discount", async () => {
    mockPrisma.$transaction.mockImplementation(async (callback: (tx: typeof mockPrisma) => unknown) => {
      mockPrisma.product.findMany.mockResolvedValue([
        { id: 1, title: "Canon EOS R7", price: 1000, stock: 5 },
      ]);
      mockPrisma.product.update.mockResolvedValue({ id: 1, stock: 3 });
      mockPrisma.coupon.findUnique.mockResolvedValue({
        code: "DESC10",
        discountPercent: 10,
        active: true,
      });
      mockPrisma.order.create.mockResolvedValue({
        orderNumber: "GT-123456",
        email: "ana@correo.com",
        subtotal: 2000,
        discount: 200,
        total: 1800,
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
        items: [{ productId: 1, quantity: 2, product: { id: 1, title: "Canon EOS R7" } }],
      });

      return callback(mockPrisma);
    });

    const response = await request(app).post("/api/orders").send({
      email: "ana@correo.com",
      firstName: "Ana",
      lastName: "García",
      address: "Av. Colón 123",
      city: "Córdoba",
      postalCode: "5000",
      paymentMethod: "card",
      couponCode: "DESC10",
      items: [{ productId: 1, quantity: 2 }],
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      orderNumber: "GT-123456",
      subtotal: 2000,
      discount: 200,
      total: 1800,
      itemsCount: 2,
    });
    expect(mockPrisma.product.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { stock: { decrement: 2 } },
    });
  });

  it("POST /api/orders returns 409 when stock is insufficient", async () => {
    mockPrisma.$transaction.mockImplementation(async (callback: (tx: typeof mockPrisma) => unknown) => {
      mockPrisma.product.findMany.mockResolvedValue([
        { id: 1, title: "Canon EOS R7", price: 1000, stock: 1 },
      ]);
      return callback(mockPrisma);
    });

    const response = await request(app).post("/api/orders").send({
      email: "ana@correo.com",
      firstName: "Ana",
      lastName: "García",
      address: "Av. Colón 123",
      city: "Córdoba",
      postalCode: "5000",
      paymentMethod: "mercadopago",
      items: [{ productId: 1, quantity: 3 }],
    });

    expect(response.status).toBe(409);
    expect(response.body.error).toContain("Stock insuficiente");
  });
});
