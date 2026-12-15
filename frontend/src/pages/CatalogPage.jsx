import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";
import { useDebounce } from "../hooks/useDebounce";
import { usePageMeta } from "../hooks/usePageMeta";
import { fetchCatalogPage } from "../services/api";

const PAGE_SIZE = 6;

const CONDITION_FILTERS = [
  { value: "todos", label: "Todos" },
  { value: "vintage", label: "Vintage" },
  { value: "nuevo", label: "Nuevos" }
];

const VALID_SORTS = new Set([
  "destacados",
  "precio-asc",
  "precio-desc",
  "anio-desc",
  "anio-asc"
]);

function parseConditionParam(param) {
  return param === "vintage" || param === "nuevo" ? param : "todos";
}

function parseSortParam(param) {
  return VALID_SORTS.has(param) ? param : "destacados";
}

function parsePageParam(param) {
  const parsed = Number.parseInt(String(param || "1"), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function CatalogPage() {
  const { products, loadingProducts, productsError, dataSource, refreshProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [condicion, setCondicion] = useState(() =>
    parseConditionParam(searchParams.get("condicion"))
  );
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [genero, setGenero] = useState(() => searchParams.get("genero") || "todos");
  const [sort, setSort] = useState(() => parseSortParam(searchParams.get("sort")));
  const [inStock, setInStock] = useState(() => searchParams.get("stock") === "1");
  const [page, setPage] = useState(() => parsePageParam(searchParams.get("page")));

  const [pageItems, setPageItems] = useState([]);
  const [genres, setGenres] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false
  });
  const [loadingPage, setLoadingPage] = useState(true);
  const [pageError, setPageError] = useState("");

  const debouncedQuery = useDebounce(query, 180);
  const lastWrittenParamsRef = useRef(searchParams.toString());

  usePageMeta({
    title: "Catálogo de Vinilos — La Vitrola",
    description:
      "Explorá nuestro catálogo de discos de vinilo vintage y lanzamientos nuevos con filtros por género, condición y stock en tiempo real."
  });

  // Sincroniza filtros cuando cambia la URL desde afuera (ej. clic en Navbar o Footer)
  useEffect(() => {
    const currentStr = searchParams.toString();
    if (currentStr === lastWrittenParamsRef.current) return;
    lastWrittenParamsRef.current = currentStr;

    const nextCond = parseConditionParam(searchParams.get("condicion"));
    const nextQ = searchParams.get("q") || "";
    const nextGenero = searchParams.get("genero") || "todos";
    const nextSort = parseSortParam(searchParams.get("sort"));
    const nextStock = searchParams.get("stock") === "1";
    const nextPage = parsePageParam(searchParams.get("page"));

    setCondicion((prev) => (prev === nextCond ? prev : nextCond));
    setQuery((prev) => (prev === nextQ ? prev : nextQ));
    setGenero((prev) => (prev === nextGenero ? prev : nextGenero));
    setSort((prev) => (prev === nextSort ? prev : nextSort));
    setInStock((prev) => (prev === nextStock ? prev : nextStock));
    setPage((prev) => (prev === nextPage ? prev : nextPage));
  }, [searchParams]);

  // Refleja filtros y página activa en la URL para permitir compartir o recargar
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (condicion !== "todos") nextParams.set("condicion", condicion);
    if (debouncedQuery.trim()) nextParams.set("q", debouncedQuery.trim());
    if (genero !== "todos") nextParams.set("genero", genero);
    if (sort !== "destacados") nextParams.set("sort", sort);
    if (inStock) nextParams.set("stock", "1");
    if (page > 1) nextParams.set("page", String(page));

    const nextStr = nextParams.toString();
    if (nextStr !== searchParams.toString()) {
      lastWrittenParamsRef.current = nextStr;
      setSearchParams(nextParams, { replace: true });
    }
  }, [condicion, debouncedQuery, genero, sort, inStock, page, searchParams, setSearchParams]);

  useEffect(() => {
    if (loadingProducts) return;

    let active = true;
    setLoadingPage(true);
    setPageError("");

    fetchCatalogPage({
      source: dataSource,
      fallbackProducts: products,
      page,
      limit: PAGE_SIZE,
      q: debouncedQuery,
      condition: condicion,
      genre: genero,
      sort,
      inStock
    })
      .then((result) => {
        if (!active) return;
        setPageItems(result.items);
        setPagination(result.pagination);
        setGenres(result.genres);
        if (result.pagination.page !== page) {
          setPage(result.pagination.page);
        }
      })
      .catch((err) => {
        if (!active) return;
        setPageItems([]);
        setPageError(err?.message || "No se pudo cargar el catálogo.");
      })
      .finally(() => {
        if (active) setLoadingPage(false);
      });

    return () => {
      active = false;
    };
  }, [loadingProducts, dataSource, products, page, debouncedQuery, condicion, genero, sort, inStock]);

  function handleFilterChange(setter, value) {
    setter(value);
    setPage(1);
  }

  function handleResetFilters() {
    setCondicion("todos");
    setQuery("");
    setGenero("todos");
    setSort("destacados");
    setInStock(false);
    setPage(1);
    if (searchParams.toString()) {
      setSearchParams({});
    }
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const effectiveError = pageError || productsError;
  const isLoading = loadingProducts || loadingPage;

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Catálogo</span>
          </nav>

          <div className="page-header-row">
            <div>
              <h1 className="section-title">Catálogo de vinilos</h1>
            </div>
            <span className="results-counter tabular-nums" aria-live="polite">
              Mostrando {pageItems.length} de {pagination.total} vinilos
            </span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <section className="catalog-filters" aria-label="Filtros del catálogo">
            <div className="filters-top">
              <div className="filter-pills" role="group" aria-label="Filtrar por condición">
                {CONDITION_FILTERS.map((opt) => {
                  const isActive = condicion === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`filter-pill${isActive ? " active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => handleFilterChange(setCondicion, opt.value)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="filter-search">
                <label className="visually-hidden" htmlFor="catalog-search">
                  Buscar por artista o álbum
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  className="field-input"
                  placeholder="Buscar por artista, álbum o género..."
                  value={query}
                  onChange={(e) => handleFilterChange(setQuery, e.target.value)}
                />
              </div>

              <div className="filter-select-wrap">
                <label className="visually-hidden" htmlFor="catalog-genre">
                  Filtrar por género
                </label>
                <select
                  id="catalog-genre"
                  className="field-select"
                  value={genero}
                  onChange={(e) => handleFilterChange(setGenero, e.target.value)}
                >
                  <option value="todos">Todos los géneros</option>
                  {genres.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-select-wrap">
                <label className="visually-hidden" htmlFor="catalog-sort">
                  Ordenar por
                </label>
                <select
                  id="catalog-sort"
                  className="field-select"
                  value={sort}
                  onChange={(e) => handleFilterChange(setSort, e.target.value)}
                >
                  <option value="destacados">Destacados</option>
                  <option value="precio-asc">Menor precio</option>
                  <option value="precio-desc">Mayor precio</option>
                  <option value="anio-desc">Más recientes</option>
                  <option value="anio-asc">Más antiguos</option>
                </select>
              </div>

              <label className="catalog-stock-toggle">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => handleFilterChange(setInStock, e.target.checked)}
                />
                <span>Solo con stock</span>
              </label>
            </div>
          </section>

          <div className="products-grid">
            {isLoading && pageItems.length === 0 ? (
              <EmptyState
                spinning
                title="Cargando vinilos..."
                description="Consultando ediciones disponibles en stock."
              />
            ) : effectiveError && pageItems.length === 0 ? (
              <EmptyState
                title="No se pudo cargar el catálogo"
                description={effectiveError}
                action={
                  <button type="button" className="btn btn-primary" onClick={refreshProducts}>
                    Reintentar
                  </button>
                }
              />
            ) : pageItems.length === 0 ? (
              <EmptyState
                title="No encontramos vinilos con esos filtros"
                description="Probá con otro artista, género o limpiá los filtros para ver todo el catálogo de La Vitrola."
                action={
                  <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
                    Ver todos los vinilos
                  </button>
                }
              />
            ) : (
              pageItems.map((product) => <VinylCard key={product.id} product={product} />)
            )}
          </div>

          {pagination.totalPages > 1 ? (
            <nav className="catalog-pagination" aria-label="Paginación del catálogo">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!pagination.hasPrev || isLoading}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                ← Anterior
              </button>
              <span className="catalog-pagination-info mono tabular-nums">
                Página {pagination.page} de {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!pagination.hasNext || isLoading}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Siguiente →
              </button>
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}
