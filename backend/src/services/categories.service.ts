import { prisma } from "../config/prisma";

export const listCategories = async () => {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return categories.map((cat) => ({
    id: cat.id,
    nombre: cat.name,
    slug: cat.slug,
  }));
};
