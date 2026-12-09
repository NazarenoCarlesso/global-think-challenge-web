import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { ProductsQuery } from "../validators/schemas";

const mapProductDto = (product: {
  id: number;
  title: string;
  description: string;
  price: Prisma.Decimal | number;
  imageUrl: string;
  rating: number;
  stock: number;
  category: { name: string };
}) => ({
  id: product.id,
  titulo: product.title,
  descripcion: product.description,
  precio: Number(product.price),
  imagen: product.imageUrl,
  fav: false,
  rating: product.rating,
  categoria: product.category.name,
  stock: product.stock,
});

const getOrderBy = (sortBy: ProductsQuery["sortBy"]): Prisma.ProductOrderByWithRelationInput => {
  if (sortBy === "price-asc") return { price: "asc" };
  if (sortBy === "price-desc") return { price: "desc" };
  if (sortBy === "rating-desc") return { rating: "desc" };
  return { id: "asc" };
};

export const listProducts = async (query: ProductsQuery) => {
  const { page, perPage, search, category, sortBy, ids } = query;

  if (ids && ids.length === 0) {
    return { first: null, prev: null, next: null, last: 0, pages: 0, items: 0, data: [] };
  }

  const where: Prisma.ProductWhereInput = {
    ...(search
      ? { title: { contains: search, mode: "insensitive" } }
      : {}),
    ...(category
      ? { category: { name: category } }
      : {}),
    ...(ids
      ? { id: { in: ids } }
      : {}),
  };

  const totalItems = await prisma.product.count({ where });
  const pages = Math.ceil(totalItems / perPage);
  const normalizedPage = Math.max(1, Math.min(page, pages || 1));

  const products = await prisma.product.findMany({
    where,
    include: { category: { select: { name: true } } },
    orderBy: getOrderBy(sortBy),
    skip: (normalizedPage - 1) * perPage,
    take: perPage,
  });

  return {
    first: pages ? 1 : null,
    prev: normalizedPage > 1 ? normalizedPage - 1 : null,
    next: normalizedPage < pages ? normalizedPage + 1 : null,
    last: pages,
    pages,
    items: totalItems,
    data: products.map(mapProductDto),
  };
};

export const findProductById = async (id: number) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { name: true } } },
  });

  return product ? mapProductDto(product) : null;
};
