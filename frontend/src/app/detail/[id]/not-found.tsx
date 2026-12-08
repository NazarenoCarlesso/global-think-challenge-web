import Link from "next/link";
import { Cart, Header } from "@/components";
import "@/components/ProductDetail.css";

export default function ProductNotFound() {
  return (
    <div className="page">
      <main className="store-main">
        <Header />
        <section className="product-detail-state" role="status">
          <p>No se encontró el producto solicitado.</p>
          <Link className="return" href="/">
            Volver
          </Link>
        </section>
        <Cart />
      </main>
    </div>
  );
}
