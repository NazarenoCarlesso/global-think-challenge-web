import process from "node:process";
import { PrismaClient } from "@prisma/client";
import { SEED_PRODUCTS } from "./seed-data";

const prisma = new PrismaClient();

const toSlug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function main() {
  const uniqueCategories = [...new Set(SEED_PRODUCTS.map((p) => p.categoria))];
  const categoryMap = new Map<string, number>();

  for (const name of uniqueCategories) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, slug: toSlug(name) },
    });
    categoryMap.set(name, category.id);
  }

  for (const item of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(item.categoria);
    if (!categoryId) continue;

    await prisma.product.upsert({
      where: { id: item.id },
      update: {
        title: item.titulo,
        description: item.descripcion,
        price: item.precio,
        imageUrl: item.imagen,
        rating: item.rating,
        categoryId,
      },
      create: {
        id: item.id,
        title: item.titulo,
        description: item.descripcion,
        price: item.precio,
        imageUrl: item.imagen,
        rating: item.rating,
        stock: 25,
        categoryId,
      },
    });
  }

  for (const code of ["DESC10", "GLOBAL10"]) {
    await prisma.coupon.upsert({
      where: { code },
      update: { discountPercent: 10, active: true },
      create: { code, discountPercent: 10, active: true },
    });
  }

  console.log(
    `Seed completado: ${uniqueCategories.length} categorías, ${SEED_PRODUCTS.length} productos y 2 cupones.`
  );
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
