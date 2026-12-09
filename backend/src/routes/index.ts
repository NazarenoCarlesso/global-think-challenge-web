import { Router, type Request, type Response, type NextFunction } from "express";
import { prisma } from "../config/prisma";
import { listCategories } from "../services/categories.service";
import { findProductById, listProducts } from "../services/products.service";
import { createOrder, findOrderByNumber } from "../services/orders.service";
import {
  createOrderSchema,
  productIdParamSchema,
  productsQuerySchema,
} from "../validators/schemas";
import { AppError } from "../middlewares/errorHandler";

const router = Router();

router.get("/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ status: "degraded", database: "disconnected" });
  }
});

router.get("/categories", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await listCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

router.get("/products", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = productsQuerySchema.parse(req.query);
    const result = await listProducts(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/products/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = productIdParamSchema.parse(req.params);
    const product = await findProductById(id);
    if (!product) {
      throw new AppError(404, "Producto no encontrado.");
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
});

router.post("/orders", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createOrderSchema.parse(req.body);
    const order = await createOrder(payload);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.get("/orders/:orderNumber", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await findOrderByNumber(String(req.params.orderNumber));
    if (!order) {
      throw new AppError(404, "Orden no encontrada.");
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
});

export { router as apiRouter };
