import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { FEATURED_DOTS_COUNT, MAX_FEATURED } from "../utils/formatters";

const CRATE_STRENGTHS = [
  {
    key: "shipping",
    binClass: "crate-bin-shipping",
    image: "/imagenes/fortalezas/envios-seguros.svg",
    alt: "Envíos seguros con empaquetado reforzado anti-golpes",
    title: "Envíos Seguros",
    pill: "Anti-golpes",
    pillClass: "crate-pill-primary",
    description:
      "Empaquetado rígido con esquinas reforzadas pensado para que cada vinilo llegue impecable a tu puerta."
  },
  {
    key: "quality",
    binClass: "crate-bin-quality",
    image: "/imagenes/fortalezas/calidad-garantizada.svg",
    alt: "Calidad garantizada en vinilos vintage y nuevos",
    title: "Calidad Garantizada",
    pill: "Verificados",
    pillClass: "crate-pill-featured",
    description:
      "Ediciones vintage con limpieza ultrasónica y revisión de surcos, más lanzamientos nuevos sellados de 180g."
  },
  {
    key: "stock",
    binClass: "crate-bin-stock",
    image: "/imagenes/fortalezas/stock-real.svg",
    alt: "Stock en tiempo real actualizado al confirmar la compra",
    title: "Stock en Tiempo Real",
    pill: "Al instante",
    pillClass: "crate-pill-primary",
    description:
      "Consultás la disponibilidad real de cada edición y el inventario se actualiza automáticamente al confirmar tu pedido."
  }
];

export function HomePage() {
  const { products, loadingProducts } = useStore();
  const trackRef = useRef(null);
  const scrollTickRef = useRef(false);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [activeDot, setActiveDot] = useState(0);

  usePageMeta({
    title: "La Vitrola — Discos de Vinilo Vintage y Nuevos",
    description:
      "Tienda virtual de discos de vinilo vintage y lanzamientos nuevos en stock. Explorá ediciones seleccionadas, escuchá adelantos y comprá online.",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "La Vitrola",
      url: typeof window !== "undefined" ? window.location.origin : "http://localhost:5173",
      potentialAction: {
        "@type": "SearchAction",
        target: `${typeof window !== "undefined" ? window.location.origin : "http://localhost:5173"}/catalogo?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    }
  });

  const arcProducts = useMemo(() => {
    const marked = products.filter((p) => p.enArco);
    if (marked.length >= 5) return marked.slice(0, 5);

    const markedIds = new Set(marked.map((p) => p.id));
    const remaining = products
      .filter((p) => !markedIds.has(p.id))
      .sort((a, b) => Number(b.destacado) - Number(a.destacado));

    return [...marked, ...remaining].slice(0, 5);
  }, [products]);

  const featuredProducts = useMemo(() => {
    const marked = products.filter((p) => p.destacado);
    return (marked.length > 0 ? marked : products).slice(0, MAX_FEATURED);
  }, [products]);

  const updateCarouselControls = useCallback(() => {
    scrollTickRef.current = false;
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const scrollLeft = track.scrollLeft;

    setCanPrev(scrollLeft > 4);
    setCanNext(scrollLeft < maxScroll - 4);

    const nextActive =
      maxScroll > 0 && FEATURED_DOTS_COUNT > 1
        ? Math.round((scrollLeft / maxScroll) * (FEATURED_DOTS_COUNT - 1))
        : 0;
    setActiveDot(nextActive);
  }, []);

  const scheduleControlsUpdate = useCallback(() => {
    if (scrollTickRef.current) return;
    scrollTickRef.current = true;
    requestAnimationFrame(updateCarouselControls);
  }, [updateCarouselControls]);

  useEffect(() => {
    scheduleControlsUpdate();
    let resizeTimer = null;

    function handleResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateCarouselControls, 100);
    }

    window.addEventListener("resize", handleResize);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
    };
  }, [featuredProducts.length, scheduleControlsUpdate, updateCarouselControls]);

  function getCarouselStep() {
    const track = trackRef.current;
    if (!track) return 360;
    const firstCard = track.querySelector(".vinyl-card");
    if (!firstCard) return 360;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 24;
    return firstCard.getBoundingClientRect().width + gap;
  }

  function handleSlide(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * getCarouselStep(), behavior: "smooth" });
  }

  function handleDotClick(idx) {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft =
      FEATURED_DOTS_COUNT > 1 ? (idx / (FEATURED_DOTS_COUNT - 1)) * maxScroll : 0;
    track.scrollTo({ left: targetLeft, behavior: "smooth" });
  }

  return (
    <>
      {/* Hero Section */}
      <section className="hero-vitrola" aria-label="Presentación de La Vitrola">
        <div className="container hero-top-content">
          <div className="hero-eyebrow-bar">
            <span className="hero-eyebrow-pill">Nueva selección semanal</span>
          </div>

          <div className="hero-arc" aria-label="Vinilos destacados en portada">
            {arcProducts.map((product, idx) => (
              <Link
                key={product.id}
                to={`/producto/${product.id}`}
                className="arc-item"
                aria-label={`${product.nombre} de ${product.artista}`}
              >
                <div className="arc-frame">
                  <img
                    src={product.imagen_url}
                    alt={product.nombre}
                    width="220"
                    height="220"
                    fetchPriority={idx === 2 ? "high" : undefined}
                    decoding="async"
                  />
                  <div className="arc-tooltip">
                    <strong>{product.artista}</strong>
                    <span>{product.nombre}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="hero-vinyl-stage">
          <div className="hero-vinyl-disc">
            <div className="hero-vinyl-label">
              <span className="hero-label-eyebrow">Discos de vinilo</span>
              <h1 className="hero-label-title">La Vitrola</h1>
              <p className="hero-label-sub">Novedades semanales y clásicos vintage en stock.</p>
              <a href="#catalogo-destacado" className="btn btn-accent">
                Explorar destacados ↓
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Sección Catálogo destacado */}
      <section className="section" id="catalogo-destacado">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curaduría analógica</span>
              <h2 className="section-title">Catálogo destacado</h2>
            </div>
          </div>

          {loadingProducts && products.length === 0 ? (
            <EmptyState
              spinning
              title="Cargando catálogo destacado..."
              description="Estamos preparando las ediciones seleccionadas de la semana."
            />
          ) : (
            <>
              <div className="carousel-wrapper" aria-label="Carrusel de vinilos destacados">
                <button
                  type="button"
                  className="carousel-arrow carousel-prev"
                  aria-label="Vinilo anterior"
                  disabled={!canPrev}
                  onClick={() => handleSlide(-1)}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>

                <div
                  className="carousel-track"
                  ref={trackRef}
                  onScroll={scheduleControlsUpdate}
                >
                  {featuredProducts.map((product) => (
                    <VinylCard key={product.id} product={product} />
                  ))}

                  <article className="carousel-cta-card" aria-label="Ver catálogo completo">
                    <div className="carousel-cta-disc" aria-hidden="true" />
                    <span className="carousel-cta-eyebrow">Más vinilos en stock</span>
                    <h3>¿Querés explorar toda la colección?</h3>
                    <p>
                      Descubrí todas las ediciones vintage y lanzamientos nuevos filtrando por
                      género o artista.
                    </p>
                    <Link to="/catalogo" className="btn btn-accent">
                      Ver catálogo completo →
                    </Link>
                  </article>
                </div>

                <button
                  type="button"
                  className="carousel-arrow carousel-next"
                  aria-label="Siguiente vinilo"
                  disabled={!canNext}
                  onClick={() => handleSlide(1)}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>

              <div className="carousel-dots" aria-label="Indicadores del carrusel">
                {Array.from({ length: FEATURED_DOTS_COUNT }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`carousel-dot${idx === activeDot ? " active" : ""}`}
                    aria-label={`Ir a la vista ${idx + 1} del carrusel`}
                    aria-current={idx === activeDot ? "true" : undefined}
                    onClick={() => handleDotClick(idx)}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Sección La Tienda — Batea de fortalezas */}
      <section className="section store-story" id="la-tienda">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Sobre La Vitrola</span>
              <h2 className="section-title">Clásicos de ayer y sonidos de hoy</h2>
            </div>
          </div>

          <div className="vinyl-crate-rack">
            {CRATE_STRENGTHS.map((item) => (
              <article key={item.key} className={`crate-bin ${item.binClass}`}>
                <div className="crate-well">
                  <div className="crate-stack">
                    <span className="crate-back-card crate-sleeve-back-2" aria-hidden="true" />
                    <span className="crate-back-card crate-sleeve-back-1" aria-hidden="true" />
                    <img
                      src={item.image}
                      alt={item.alt}
                      width="240"
                      height="240"
                      className="crate-sleeve crate-sleeve-front"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="crate-front">
                  <div className="crate-front-head">
                    <h3>{item.title}</h3>
                    <span className={`crate-pill ${item.pillClass}`}>{item.pill}</span>
                  </div>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

