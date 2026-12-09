import Link from "next/link";
import "@/components/products/ProductDetail.css";

export default function ProductNotFound() {
  return (
    <section className="product-detail-state" role="status">
      <p>No se encontró el producto solicitado.</p>
      <Link className="return" href="/">
        Volver
      </Link>
    </section>
  );
}
