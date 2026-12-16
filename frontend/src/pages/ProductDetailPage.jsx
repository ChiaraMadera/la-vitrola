import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AudioPreviewCard } from "../components/AudioPreviewCard";
import { ConditionBadge } from "../components/ConditionBadge";
import { EmptyState } from "../components/EmptyState";
import { StockIndicator } from "../components/StockIndicator";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";
import { useToast } from "../context/ToastContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { createProductReview, fetchProductReviews, subscribeStockAlert } from "../services/api";
import { formatPrice } from "../utils/formatters";

export function ProductDetailPage() {
  const { id } = useParams();
  const {
    products,
    loadingProducts,
    getProductById,
    loadProductById,
    getCartQuantityFor,
    addToCart
  } = useStore();

  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const { showToast } = useToast();

  const [alertEmail, setAlertEmail] = useState("");
  const [sendingAlert, setSendingAlert] = useState(false);
  const [alertConfirmedMsg, setAlertConfirmedMsg] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ count: 0, average: 0 });
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setAlertEmail("");
    setAlertConfirmedMsg("");
  }, [id]);

  useEffect(() => {
    if (!id) {
      setFetchedProduct(null);
      setLoadingDetail(false);
      return;
    }

    let active = true;
    setLoadingDetail(true);

    loadProductById(id)
      .then((item) => {
        if (!active) return;
        setFetchedProduct(item);
      })
      .catch(() => {
        if (!active) return;
        setFetchedProduct(null);
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [id, loadProductById]);

  const product = useMemo(() => {
    if (id) {
      const fromStore = getProductById(id);
      if (fromStore) return fromStore;
      if (fetchedProduct && Number(fetchedProduct.id) === Number(id)) return fetchedProduct;
      return null;
    }
    return products[0] || null;
  }, [id, getProductById, fetchedProduct, products]);

  const [selectedQty, setSelectedQty] = useState(1);

  useEffect(() => {
    if (!product?.id) return undefined;
    let active = true;

    fetchProductReviews(product.id)
      .then((data) => {
        if (!active) return;
        setReviews(data.reviews);
        setReviewSummary(data.summary);
      })
      .catch(() => {
        if (!active) return;
        setReviews([]);
        setReviewSummary({ count: 0, average: 0 });
      });

    return () => {
      active = false;
    };
  }, [product?.id]);

  async function handleStockAlertSubmit(e) {
    e.preventDefault();
    if (!product) return;

    setSendingAlert(true);
    try {
      const res = await subscribeStockAlert(product.id, alertEmail);
      setAlertConfirmedMsg(res.message);
      setAlertEmail("");
      showToast("Aviso de reposición registrado");
    } catch (error) {
      showToast(error.message, "warn");
    } finally {
      setSendingAlert(false);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!product) return;

    setSubmittingReview(true);
    try {
      await createProductReview(product.id, {
        author: reviewAuthor,
        rating: reviewRating,
        comment: reviewComment
      });

      const updated = await fetchProductReviews(product.id);
      setReviews(updated.reviews);
      setReviewSummary(updated.summary);
      setReviewAuthor("");
      setReviewRating(5);
      setReviewComment("");
      showToast("¡Reseña publicada!");
    } catch (error) {
      showToast(error.message, "warn");
    } finally {
      setSubmittingReview(false);
    }
  }

  useEffect(() => {
    setSelectedQty(1);
  }, [id]);

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `${product.nombre} — ${product.artista}`,
      description: product.descripcion,
      image: product.imagen_url,
      brand: {
        "@type": "MusicGroup",
        name: product.artista
      },
      offers: {
        "@type": "Offer",
        priceCurrency: "ARS",
        price: product.precio,
        availability:
          product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
      }
    };
  }, [product]);

  usePageMeta({
    title: product ? `${product.nombre} (${product.artista}) — La Vitrola` : "Detalle del vinilo — La Vitrola",
    description: product
      ? `${product.nombre} de ${product.artista} (${product.anio}) en vinilo ${product.condicion}. ${product.descripcion}`
      : "Consultá la ficha técnica, lista de canciones y stock disponible en La Vitrola.",
    jsonLd: productJsonLd
  });

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id)
      .sort((a, b) => {
        const scoreA =
          (a.genero === product.genero ? 2 : 0) + (a.condicion === product.condicion ? 1 : 0);
        const scoreB =
          (b.genero === product.genero ? 2 : 0) + (b.condicion === product.condicion ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [products, product]);

  if ((loadingProducts || loadingDetail) && !product) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            spinning
            headingLevel="h1"
            title="Cargando ficha del vinilo..."
            description="Obteniendo detalles de la edición y stock actualizado."
          />
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            headingLevel="h1"
            title="Vinilo no encontrado"
            description="El disco que buscás no existe o fue retirado del catálogo."
            action={
              <Link to="/catalogo" className="btn btn-primary">
                Volver al catálogo
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const inCart = getCartQuantityFor(product.id);
  const remaining = Math.max(0, product.stock - inCart);
  const effectiveQty = remaining > 0 ? Math.min(selectedQty, remaining) : 1;
  const canAdd = product.stock > 0 && remaining > 0;

  const trackSides = Array.isArray(product.canciones) ? product.canciones : [];
  const totalTracks = trackSides.reduce((acc, side) => acc + side.pistas.length, 0);

  let trackCounter = 0;

  function handleAddToCart() {
    const res = addToCart(product.id, effectiveQty);
    if (res.ok) {
      setSelectedQty(1);
    }
  }

  return (
    <>
      <section className="detail-showcase">
        <div className="container">
          <div className="detail-topbar">
            <Link to="/catalogo" className="detail-back-link">
              ← Volver al catálogo
            </Link>
            <nav className="breadcrumb detail-breadcrumb" aria-label="Ruta">
              <Link to="/">Inicio</Link>
              <span>/</span>
              <Link to="/catalogo">Catálogo</Link>
              <span>/</span>
              <span>{product.genero}</span>
            </nav>
          </div>

          <div className="detail-hero-grid">
            <div className="detail-stage">
              <div className="detail-vinyl-pack">
                <div className="vinyl-sleeve-cover detail-sleeve-cover">
                  <img
                    src={product.imagen_url}
                    alt={`Portada de ${product.nombre} de ${product.artista}`}
                    width="460"
                    height="460"
                    fetchPriority="high"
                  />
                </div>
                <div
                  className={`vinyl-disc-peek ${product.edicionClase || "edition-classic"}`}
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="detail-editorial">
              <div className="detail-badges">
                <ConditionBadge condicion={product.condicion} soldOut={product.stock <= 0} />
                <span className="detail-meta-inline">
                  {product.genero} · {product.anio}
                </span>
              </div>

              <p className="detail-artist">{product.artista}</p>
              <h1 className="detail-title">{product.nombre}</h1>
              <p className="detail-description">{product.descripcion}</p>

              <div className="detail-buy-bar">
                <div className="detail-buy-top">
                  <div>
                    <span className="detail-buy-label">Precio de lista</span>
                    <div className="detail-price tabular-nums">{formatPrice(product.precio)}</div>
                  </div>
                  <div className="detail-buy-stock">
                    <StockIndicator stock={product.stock} />
                  </div>
                </div>

                {inCart > 0 ? (
                  <div className="detail-cart-note">
                    Ya tenés <strong>{inCart}</strong> {inCart === 1 ? "unidad" : "unidades"} en tu
                    carrito
                    {remaining > 0
                      ? ` · Podés sumar hasta ${remaining} más.`
                      : " · Alcanzaste el stock máximo."}
                  </div>
                ) : null}

                <div className="purchase-controls">
                  <div className="qty-stepper detail-stepper" aria-label="Selector de cantidad">
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={!canAdd || effectiveQty <= 1}
                      aria-label="Restar unidad"
                      onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span className="qty-value tabular-nums">{canAdd ? effectiveQty : 0}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={!canAdd || effectiveQty >= remaining}
                      aria-label="Sumar unidad"
                      onClick={() => setSelectedQty((q) => Math.min(remaining, q + 1))}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-accent detail-add-cta"
                    disabled={!canAdd}
                    onClick={handleAddToCart}
                  >
                    {product.stock <= 0
                      ? "Sin stock disponible"
                      : remaining <= 0
                        ? "Stock máximo en carrito"
                        : "Añadir al carrito"}
                  </button>

                  <Link
                    to="/carrito"
                    className="btn detail-cart-link"
                    aria-label="Ir al carrito de compras"
                  >
                    Ver carrito
                  </Link>
                </div>

                {product.stock <= 0 ? (
                  <form onSubmit={handleStockAlertSubmit} className="mt-3 pt-3 border-top">
                    <label
                      htmlFor="stock-alert-email"
                      className="form-label small fw-semibold mb-1"
                    >
                      ¿Querés que te avisemos cuando vuelva a entrar este vinilo?
                    </label>
                    <div className="d-flex gap-2">
                      <input
                        id="stock-alert-email"
                        type="email"
                        autoComplete="email"
                        className="form-control form-control-sm"
                        placeholder="tu@correo.com"
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                        required
                      />
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm text-nowrap"
                        disabled={sendingAlert}
                      >
                        {sendingAlert ? "Guardando..." : "Avisarme"}
                      </button>
                    </div>
                    {alertConfirmedMsg ? (
                      <small className="text-success d-block mt-1" role="status">
                        {alertConfirmedMsg}
                      </small>
                    ) : null}
                  </form>
                ) : null}
              </div>

              <AudioPreviewCard product={product} />
            </div>
          </div>
        </div>
      </section>

      <section className="section detail-dossier-section">
        <div className="container">
          <div className="detail-dossier-grid">
            <aside className="liner-notes" aria-label="Ficha técnica de la edición">
              <div className="dossier-head">
                <div>
                  <span className="section-eyebrow">Edición</span>
                  <h2>Ficha técnica</h2>
                </div>
              </div>

              <dl className="liner-notes-list">
                <div className="liner-row">
                  <dt>Artista</dt>
                  <dd>{product.artista}</dd>
                </div>
                <div className="liner-row">
                  <dt>Condición</dt>
                  <dd>{product.condicion === "vintage" ? "Vinilo Vintage" : "Vinilo Nuevo"}</dd>
                </div>
                <div className="liner-row">
                  <dt>Año</dt>
                  <dd className="tabular-nums">{product.anio}</dd>
                </div>
                <div className="liner-row">
                  <dt>Género</dt>
                  <dd>{product.genero}</dd>
                </div>
                <div className="liner-row">
                  <dt>Sello</dt>
                  <dd>{product.sello}</dd>
                </div>
                <div className="liner-row">
                  <dt>Formato</dt>
                  <dd>{product.formato}</dd>
                </div>
              </dl>

              <p className="liner-guarantee">
                Envío protegido con empaquetado reforzado anti-golpes y control de calidad previo al
                despacho.
              </p>
            </aside>

            {trackSides.length > 0 ? (
              <section className="tracklist-ledger" aria-label="Lista de canciones">
                <div className="dossier-head">
                  <div>
                    <span className="section-eyebrow">Contraportada</span>
                    <h2>Lista de canciones</h2>
                  </div>
                  <span className="results-counter tabular-nums">
                    {totalTracks} {totalTracks === 1 ? "pista" : "pistas"}
                  </span>
                </div>

                <div className="tracklist-sides">
                  {trackSides.map((side) => (
                    <div key={side.lado} className="tracklist-side">
                      <div className="tracklist-side-head">
                        <span className="tracklist-side-title">{side.lado}</span>
                      </div>
                      <ol className="tracklist-songs">
                        {side.pistas.map((song) => {
                          trackCounter += 1;
                          return (
                            <li key={`${side.lado}-${trackCounter}`} className="tracklist-song">
                              <span className="tracklist-num tabular-nums">
                                {String(trackCounter).padStart(2, "0")}
                              </span>
                              <span className="tracklist-name">{song}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section detail-reviews-section" aria-label="Reseñas de clientes">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Comunidad</span>
              <h2 className="section-title">
                Reseñas de clientes{" "}
                {reviewSummary.count > 0 ? (
                  <span className="fs-5 text-muted fw-normal">
                    (★ {reviewSummary.average.toFixed(1)} · {reviewSummary.count})
                  </span>
                ) : null}
              </h2>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <form
                onSubmit={handleReviewSubmit}
                className="p-4 rounded border bg-white shadow-sm"
              >
                <h3 className="h5 mb-3">Dejá tu opinión</h3>

                <div className="mb-3">
                  <span className="form-label small fw-semibold d-block">Puntuación</span>
                  <div
                    className="d-flex gap-1"
                    role="group"
                    aria-label="Calificación de 1 a 5 estrellas"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`btn btn-link text-decoration-none fs-4 p-0 ${
                          star <= reviewRating ? "text-warning" : "text-muted"
                        }`}
                        aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
                        aria-pressed={star === reviewRating}
                      >
                        ★
                      </button>
                    ))}
                    <span className="ms-2 align-self-center small text-muted">
                      {reviewRating} de 5
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="review-author" className="form-label small fw-semibold">
                    Tu nombre
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    autoComplete="name"
                    className="form-control form-control-sm"
                    placeholder="Ej: Juan Pérez"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="review-comment" className="form-label small fw-semibold">
                    Comentario
                  </label>
                  <textarea
                    id="review-comment"
                    rows="3"
                    maxLength={300}
                    className="form-control form-control-sm"
                    placeholder="¿Qué te pareció el sonido o la edición de este vinilo?"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                  <small className="text-muted d-block text-end mt-1">
                    {reviewComment.length}/300
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-sm w-100"
                  disabled={submittingReview}
                >
                  {submittingReview ? "Publicando..." : "Publicar reseña"}
                </button>
              </form>
            </div>

            <div className="col-12 col-lg-7">
              {reviews.length === 0 ? (
                <div className="p-4 rounded border bg-light text-center text-muted">
                  Aún no hay reseñas para este vinilo. ¡Sé el primero en calificarlo!
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {reviews.map((rev) => (
                    <article key={rev.id} className="p-3 rounded border bg-white">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div>
                          <strong>{rev.author}</strong>
                          {rev.created_at ? (
                            <small className="text-muted ms-2">
                              {new Date(`${rev.created_at}Z`).toLocaleDateString("es-AR", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                              })}
                            </small>
                          ) : null}
                        </div>
                        <span
                          className="fs-5 text-warning fw-bold"
                          aria-label={`${rev.rating} de 5 estrellas`}
                        >
                          {"★".repeat(rev.rating)}
                          <span className="text-muted" aria-hidden="true">
                            {"☆".repeat(5 - rev.rating)}
                          </span>
                        </span>
                      </div>
                      {rev.comment ? (
                        <p className="mb-0 small text-secondary">{rev.comment}</p>
                      ) : null}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="section detail-related-section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Seguí escuchando</span>
                <h2 className="section-title">También te puede interesar</h2>
              </div>
              <Link to="/catalogo" className="btn btn-outline btn-sm">
                Ver todo el catálogo →
              </Link>
            </div>

            <div className="products-grid">
              {relatedProducts.map((related) => (
                <VinylCard key={related.id} product={related} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

