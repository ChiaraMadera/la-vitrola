import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { usePageMeta } from "../hooks/usePageMeta";

export function NotFoundPage() {
  usePageMeta({
    title: "Página no encontrada — La Vitrola",
    description: "La página que buscás no existe en La Vitrola.",
    noindex: true
  });

  return (
    <section className="section">
      <div className="container">
        <EmptyState
          headingLevel="h1"
          title="404 — Página no encontrada"
          description="El vinilo o la ruta que estás buscando no existe o cambió de dirección."
          action={
            <div className="receipt-actions">
              <Link to="/catalogo" className="btn btn-primary">
                Ir al catálogo
              </Link>
              <Link to="/" className="btn btn-outline">
                Volver al inicio
              </Link>
            </div>
          }
        />
      </div>
    </section>
  );
}
