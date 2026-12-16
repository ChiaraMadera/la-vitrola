import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatPrice } from "../utils/formatters";
import { ConditionBadge } from "./ConditionBadge";
import { StockIndicator } from "./StockIndicator";

export function VinylCard({ product }) {
  const { getCartQuantityFor, addToCart, isFavorite, toggleFavorite } = useStore();
  const inCart = getCartQuantityFor(product.id);
  const soldOut = product.stock <= 0;
  const atLimit = !soldOut && inCart >= product.stock;
  const liked = isFavorite(product.id);

  let addBtnLabel = "Añadir";
  if (soldOut) addBtnLabel = "Agotado";
  else if (atLimit) addBtnLabel = "Máx. stock";

  return (
    <article className={`vinyl-card${soldOut ? " is-sold-out" : ""}`}>
      <div className="vinyl-stage">
        <div className="vinyl-card-badges">
          <ConditionBadge condicion={product.condicion} soldOut={soldOut} />
          <span className="vinyl-genre-tag">
            {product.genero} · {product.anio}
          </span>
        </div>

        <button
          type="button"
          className={`vinyl-fav-btn${liked ? " is-active" : ""}`}
          onClick={() => toggleFavorite(product.id)}
          aria-label={
            liked
              ? `Quitar ${product.nombre} de favoritos`
              : `Guardar ${product.nombre} en favoritos`
          }
          aria-pressed={liked}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </button>

        <Link
          to={`/producto/${product.id}`}
          className="vinyl-pack"
          aria-label={`Ver detalle de ${product.nombre}`}
        >
          <div className="vinyl-sleeve-cover">
            <img
              src={product.imagen_url}
              alt={`Portada de ${product.nombre} - ${product.artista}`}
              width="320"
              height="320"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div
            className={`vinyl-disc-peek ${product.edicionClase || "edition-classic"}`}
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="vinyl-card-body">
        <div className="vinyl-artist">{product.artista}</div>
        <h3 className="vinyl-title">
          <Link to={`/producto/${product.id}`}>{product.nombre}</Link>
        </h3>
        <p className="vinyl-desc">{product.descripcion}</p>

        <div className="vinyl-meta-row">
          <span className="vinyl-price tabular-nums">{formatPrice(product.precio)}</span>
          <StockIndicator stock={product.stock} />
        </div>

        <div className="d-flex align-items-center gap-1 small mb-1" aria-label="Calificación del vinilo">
          {product.reviewsCount > 0 ? (
            <>
              <span className="text-warning fw-bold" aria-hidden="true">
                ★
              </span>
              <span className="fw-semibold">{product.ratingAvg.toFixed(1)}</span>
              <span className="text-muted">({product.reviewsCount})</span>
            </>
          ) : (
            <span className="text-muted">☆ Sin reseñas</span>
          )}
        </div>

        <div className="vinyl-card-actions">
          <Link to={`/producto/${product.id}`} className="btn btn-outline btn-sm">
            Ver detalle
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={soldOut || atLimit}
            onClick={() => addToCart(product.id, 1)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span>{addBtnLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

