import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cart, ProductDetail, Header } from "@/components";
import { getProductById } from "@/services/products";

interface DetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id).catch(() => null);

  if (!product) {
    return {
      title: "Producto no encontrado | Global Think Store",
    };
  }

  return {
    title: `${product.titulo} | Global Think Store`,
    description: product.descripcion,
  };
}

export default async function Detail({ params }: DetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="page">
      <main className="store-main">
        <Header />
        <ProductDetail product={product} />
        <Cart />
      </main>
    </div>
  );
}
