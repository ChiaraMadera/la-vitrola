import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { VinylCard } from "../components/VinylCard";
import { useStore } from "../context/StoreContext";
import { useDebounce } from "../hooks/useDebounce";

const CONDITION_FILTERS = [
  { value: "todos", label: "Todos" },
  { value: "vintage", label: "Vintage" },
  { value: "nuevo", label: "Nuevos" }
];

function parseConditionParam(param) {
  return param === "vintage" || param === "nuevo" ? param : "todos";
}

export function CatalogPage() {
  const { products, loadingProducts, productsError, refreshProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [condicion, setCondicion] = useState(() =>
    parseConditionParam(searchParams.get("condicion"))
  );
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [genero, setGenero] = useState("todos");
  const [sort, setSort] = useState("destacados");

  const debouncedQuery = useDebounce(query, 120);

  useEffect(() => {
    document.title = "Catálogo — La Vitrola";
  }, []);

  // Sincroniza filtros cuando el usuario llega desde el navbar o footer con query params
  useEffect(() => {
    const paramCond = searchParams.get("condicion");
    const paramQ = searchParams.get("q");
    if (paramCond !== null) setCondicion(parseConditionParam(paramCond));
    if (paramQ !== null) setQuery(paramQ);
  }, [searchParams]);

  const genres = useMemo(
    () => [...new Set(products.map((p) => p.genero))].sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (condicion !== "todos" && p.condicion !== condicion) return false;
      if (genero !== "todos" && p.genero !== genero) return false;
      if (term) {
        const haystack = `${p.artista} ${p.nombre} ${p.sello} ${p.genero}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "precio-asc":
        sorted.sort((a, b) => a.precio - b.precio);
        break;
      case "precio-desc":
        sorted.sort((a, b) => b.precio - a.precio);
        break;
      case "anio-desc":
        sorted.sort((a, b) => b.anio - a.anio);
        break;
      case "anio-asc":
        sorted.sort((a, b) => a.anio - b.anio);
        break;
      default:
        sorted.sort((a, b) => Number(b.destacado) - Number(a.destacado));
    }

    return sorted;
  }, [products, condicion, genero, debouncedQuery, sort]);

  function handleResetFilters() {
    setCondicion("todos");
    setQuery("");
    setGenero("todos");
    setSort("destacados");
    if (searchParams.toString()) {
      setSearchParams({});
    }
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span>/</span>
            <span>Catálogo</span>
          </nav>

          <div className="page-header-row">
            <div>
              <h1 className="section-title">Catálogo de vinilos</h1>
            </div>
            <span className="results-counter tabular-nums">
              Mostrando {filteredProducts.length} de {products.length} vinilos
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
                      onClick={() => setCondicion(opt.value)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button type="button" className="btn btn-ghost btn-sm" onClick={handleResetFilters}>
                Limpiar filtros
              </button>
            </div>

            <div className="filters-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="filter-artist">
                  Artista o álbum
                </label>
                <input
                  type="search"
                  id="filter-artist"
                  className="field-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ej. Miles Davis, Charly, Pink Floyd..."
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="filter-genre">
                  Género musical
                </label>
                <select
                  id="filter-genre"
                  className="field-select"
                  value={genero}
                  onChange={(e) => setGenero(e.target.value)}
                >
                  <option value="todos">Todos los géneros</option>
                  {genres.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="filter-sort">
                  Ordenar por
                </label>
                <select
                  id="filter-sort"
                  className="field-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="destacados">Destacados</option>
                  <option value="precio-asc">Menor precio</option>
                  <option value="precio-desc">Mayor precio</option>
                  <option value="anio-desc">Más recientes</option>
                  <option value="anio-asc">Más antiguos</option>
                </select>
              </div>
            </div>
          </section>

          <div className="products-grid">
            {loadingProducts && products.length === 0 ? (
              <EmptyState
                spinning
                title="Cargando vinilos..."
                description="Consultando ediciones disponibles en stock."
              />
            ) : productsError && products.length === 0 ? (
              <EmptyState
                title="No se pudo cargar el catálogo"
                description={productsError}
                action={
                  <button type="button" className="btn btn-primary" onClick={refreshProducts}>
                    Reintentar
                  </button>
                }
              />
            ) : filteredProducts.length === 0 ? (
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
              filteredProducts.map((product) => <VinylCard key={product.id} product={product} />)
            )}
          </div>
        </div>
      </section>
    </>
  );
}

