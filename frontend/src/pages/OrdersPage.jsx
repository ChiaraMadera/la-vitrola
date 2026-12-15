import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../context/StoreContext";
import { lookupOrders } from "../services/api";
import { formatPrice } from "../utils/formatters";

export function OrdersPage() {
  const { dataSource } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get("code") || searchParams.get("email") || "";
  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Mis Pedidos — La Vitrola";
  }, []);

  useEffect(() => {
    if (!initialQuery.trim()) return;

    let active = true;
    setLoading(true);
    setError("");
    setHasSearched(true);

    lookupOrders({ source: dataSource, query: initialQuery })
      .then((results) => {
        if (!active) return;
        setOrders(results);
      })
      .catch((err) => {
        if (!active) return;
        setOrders([]);
        setError(err?.message || "No se pudo consultar el pedido.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialQuery, dataSource]);

  async function handleSubmit(event) {
    event.preventDefault();
    const clean = query.trim();
    if (!clean) {
      setError("Ingresá tu código de orden (ej. VIT-482910) o tu email.");
      return;
    }

    setLoading(true);
    setError("");
    setHasSearched(true);

    const nextParams = clean.includes("@") ? { email: clean } : { code: clean.replace(/^#/, "") };
    setSearchParams(nextParams, { replace: true });

    try {
      const results = await lookupOrders({ source: dataSource, query: clean });
      setOrders(results);
    } catch (err) {
      setOrders([]);
      setError(err?.message || "No se pudo consultar el pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span>/</span>
            <span>Mis pedidos</span>
          </nav>

          <div className="page-header-row">
            <h1 className="section-title">Consulta de pedidos</h1>
            <Link to="/catalogo" className="btn btn-outline btn-sm">
              ← Volver al catálogo
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <form className="orders-search-bar" onSubmit={handleSubmit} noValidate>
            <label className="sr-only" htmlFor="orders-lookup-input">
              Código de orden o email
            </label>
            <input
              id="orders-lookup-input"
              type="text"
              className="field-input"
              placeholder="Ingresá tu código (ej. VIT-482910) o tu email de compra..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (error) setError("");
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Buscando..." : "Buscar pedido"}
            </button>
          </form>

          {error ? (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          ) : null}

          {loading ? (
            <EmptyState
              spinning
              title="Buscando pedidos..."
              description="Consultando el historial registrado en La Vitrola."
            />
          ) : !hasSearched ? (
            <EmptyState
              title="Seguí tus compras en La Vitrola"
              description="Ingresá el código #VIT-XXXXXX de tu comprobante o el email con el que compraste para ver el detalle completo."
            />
          ) : orders.length === 0 ? (
            <EmptyState
              title="No encontramos pedidos con ese dato"
              description="Verificá que el código o el email coincidan con los usados al confirmar la compra."
              action={
                <Link to="/catalogo" className="btn btn-primary">
                  Explorar catálogo
                </Link>
              }
            />
          ) : (
            <div className="orders-history-list">
              {orders.map((order) => (
                <article key={order.codigo || order.id} className="receipt-card orders-history-card">
                  <div className="receipt-header">
                    <h2>Orden #{order.codigo}</h2>
                    <div className="receipt-meta">
                      <span>
                        CLIENTE: <strong>{order.cliente}</strong>
                      </span>
                      <span>
                        FECHA: <strong>{order.fecha}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="receipt-details-grid">
                    <div>
                      <span className="receipt-detail-label">Medio de envío</span>
                      <strong>{order.envio}</strong>
                      <div>{order.direccion}</div>
                    </div>
                    <div>
                      <span className="receipt-detail-label">Método de pago</span>
                      <strong>{order.pago}</strong>
                      <div>{order.email}</div>
                    </div>
                  </div>

                  <div>
                    {order.items.map((item) => (
                      <div key={`${order.codigo}-${item.producto_id}`} className="checkout-line">
                        <div>
                          <strong>{item.nombre}</strong>
                          <div className="mono checkout-line-meta">
                            {item.artista} · {item.cantidad} × {formatPrice(item.precio_unitario)}
                          </div>
                        </div>
                        <strong className="tabular-nums">{formatPrice(item.subtotal)}</strong>
                      </div>
                    ))}
                  </div>

                  {order.descuento > 0 ? (
                    <div className="checkout-line">
                      <span>
                        Descuento aplicado{order.cupon ? ` (Cupón ${order.cupon})` : ""}
                      </span>
                      <strong className="tabular-nums">−{formatPrice(order.descuento)}</strong>
                    </div>
                  ) : null}

                  <div className="checkout-line">
                    <span>Costo de envío</span>
                    <strong className="tabular-nums">
                      {order.costo_envio === 0 ? "Gratis" : formatPrice(order.costo_envio)}
                    </strong>
                  </div>

                  <div className="receipt-total-bar">
                    <span>Total abonado</span>
                    <span className="tabular-nums">{formatPrice(order.total)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
