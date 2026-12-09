"use client";

import Link from "next/link";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <section className="empty-state" role="alert">
      <span className="empty-state__eyebrow">Error inesperado</span>
      <h2>Algo salió mal</h2>
      <p>{error.message || "Ocurrió un error al cargar esta sección."}</p>
      <div className="header__actions">
        <button className="chip chip--active" type="button" onClick={reset}>
          Reintentar
        </button>
        <Link className="chip" href="/">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
