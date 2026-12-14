import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";

export function FavoritesPage() {
    const { favoriteProducts, loadingProducts } = useStore();

    return (
        <section className="section-block">
        <div className="container">
            <div className="section-head">
            <div>
                <span className="eyebrow">Tu colección deseada</span>
                <h1>Mis Favoritos ({favoriteProducts.length})</h1>
            </div>
            <Link to="/catalogo" className="btn btn-outline btn-sm">
                Explorar catálogo
            </Link>
            </div>

            {loadingProducts ? (
            <p>Cargando tus discos favoritos...</p>
            ) : favoriteProducts.length === 0 ? (
            <EmptyState
                title="Tu wishlist está vacía"
                description="Marca con el corazón los vinilos que más te gusten en el catálogo para guardarlos aquí."
                actionLabel="Ir al catálogo"
                actionTo="/catalogo"
            />
            ) : (
            <div className="row g-4">
                {favoriteProducts.map((product) => (
                <div key={product.id} className="col-12 col-md-6 col-lg-4">
                    <VinylCard product={product} />
                </div>
                ))}
            </div>
            )}
        </div>
        </section>
    );
}
