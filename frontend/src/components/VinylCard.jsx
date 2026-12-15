import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatPrice } from "../utils/formatters";
import { ConditionBadge } from "./ConditionBadge";
import { StockIndicator } from "./StockIndicator";

export function VinylCard({ product }) {
  const { getCartQuantityFor, addToCart } = useStore();
  const inCart = getCartQuantityFor(product.id);
  const soldOut = product.stock <= 0;
  const atLimit = !soldOut && inCart >= product.stock;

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

