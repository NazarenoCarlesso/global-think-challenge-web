import Link from "next/link";

export default function NotFound() {
  return (
    <section className="empty-state" role="status">
      <span className="empty-state__eyebrow">Error 404</span>
      <h2>Página no encontrada</h2>
      <p>La ruta que buscás no existe o fue movida.</p>
      <Link className="chip chip--active empty-state__clear" href="/">
        Volver a la tienda
      </Link>
    </section>
  );
}
