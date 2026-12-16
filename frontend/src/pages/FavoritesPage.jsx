import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";
import { usePageMeta } from "../hooks/usePageMeta";

export function FavoritesPage() {
  const { favoriteProducts } = useStore();

  usePageMeta({
    title: "Favoritos — La Vitrola",
    description: "Tu lista de deseos con los discos de vinilo que guardaste en La Vitrola.",
    noindex: true
  });

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Favoritos</span>
          </nav>

          <div className="page-header-row">
            <h1 className="section-title">Mis favoritos</h1>
            <Link to="/catalogo" className="btn btn-outline btn-sm">
              ← Seguir explorando
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {favoriteProducts.length === 0 ? (
            <EmptyState
              title="Tu lista de favoritos está vacía"
              description="Marcá con el corazón los vinilos que más te gusten en el catálogo para guardarlos acá."
              action={
                <Link to="/catalogo" className="btn btn-primary">
                  Explorar catálogo
                </Link>
              }
            />
          ) : (
            <div className="products-grid">
              {favoriteProducts.map((product) => (
                <VinylCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
