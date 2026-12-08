import { Header } from "@/components";
import "@/components/ProductDetail.css";

export default function ProductDetailLoading() {
  return (
    <div className="page">
      <main className="store-main">
        <Header />
        <section className="product-detail-state" role="status">
          Cargando producto...
        </section>
      </main>
    </div>
  );
}
