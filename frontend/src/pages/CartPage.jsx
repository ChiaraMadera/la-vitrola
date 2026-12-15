import { Link } from "react-router-dom";
import { ConditionBadge } from "../components/ConditionBadge";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../context/StoreContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { formatPrice } from "../utils/formatters";

export function CartPage() {
  const { enrichedCart, updateCartItemQty, removeFromCart, clearCart } = useStore();
  const { items, totalUnits, totalAmount, freeShipping } = enrichedCart;

  usePageMeta({
    title: "Tu Carrito — La Vitrola",
    description: "Revisá los vinilos seleccionados, ajustá cantidades según stock y continuá al checkout.",
    noindex: true
  });

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Carrito</span>
          </nav>

          <div className="page-header-row">
            <h1 className="section-title">Tu carrito</h1>
            <Link to="/catalogo" className="btn btn-outline btn-sm">
              ← Seguir explorando
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {items.length === 0 ? (
            <EmptyState
              title="Tu carrito está vacío"
              description="Todavía no agregaste ningún vinilo. Explorá nuestras ediciones vintage y lanzamientos nuevos."
              action={
                <Link to="/catalogo" className="btn btn-primary">
                  Explorar catálogo
                </Link>
              }
            />
          ) : (
            <div className="cart-layout">
              <div className="cart-list">
                {items.map(({ product, cantidad }) => {
                  const subtotal = product.precio * cantidad;
                  const atMax = cantidad >= product.stock;

                  return (
                    <article key={product.id} className="cart-item">
                      <Link
                        to={`/producto/${product.id}`}
                        className={`cart-item-thumb ${product.edicionClase || "edition-classic"}`}
                      >
                        <img
                          src={product.imagen_url}
                          alt={product.nombre}
                          width="96"
                          height="96"
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>

                      <div className="cart-item-info">
                        <div className="cart-item-sub">
                          {product.artista} · {product.genero}
                        </div>
                        <h3>
                          <Link to={`/producto/${product.id}`}>{product.nombre}</Link>
                        </h3>
                        <div className="cart-item-meta">
                          <ConditionBadge condicion={product.condicion} />
                          <span className="tabular-nums">
                            Precio unitario: <strong>{formatPrice(product.precio)}</strong>
                          </span>
                          <span className="mono cart-item-stock">(Stock: {product.stock})</span>
                        </div>
                        {atMax ? (
                          <div className="cart-stock-warn">Máximo stock disponible alcanzado</div>
                        ) : null}
                      </div>

                      <div className="cart-item-right">
                        <span className="cart-item-subtotal tabular-nums">
                          {formatPrice(subtotal)}
                        </span>
                        <div className="cart-item-controls">
                          <div className="qty-stepper">
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label="Disminuir cantidad"
                              onClick={() => updateCartItemQty(product.id, -1)}
                            >
                              −
                            </button>
                            <span className="qty-value tabular-nums">{cantidad}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              disabled={atMax}
                              aria-label="Aumentar cantidad"
                              onClick={() => updateCartItemQty(product.id, 1)}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            aria-label={`Eliminar ${product.nombre}`}
                            onClick={() => removeFromCart(product.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="summary-card" aria-label="Resumen de compra">
                <h2>Resumen del pedido</h2>
                <div className="summary-row">
                  <span>Discos seleccionados</span>
                  <strong className="tabular-nums">
                    {totalUnits} {totalUnits === 1 ? "vinilo" : "vinilos"}
                  </strong>
                </div>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong className="tabular-nums">{formatPrice(totalAmount)}</strong>
                </div>
                <div className="summary-row">
                  <span>Envío estimado</span>
                  <strong>{freeShipping ? "Gratis" : "A coordinar"}</strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(totalAmount)}</span>
                </div>

                <div className="summary-actions">
                  <Link to="/checkout" className="btn btn-accent">
                    Continuar a la compra →
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => clearCart(false)}
                  >
                    Vaciar carrito
                  </button>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

