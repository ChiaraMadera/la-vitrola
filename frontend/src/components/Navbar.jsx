import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function Navbar() {
  const { totalCartUnits, totalFavorites } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("q") || "";
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchValue(params.get("q") || "");
    setMenuOpen(false);
  }, [location.pathname, location.search, location.hash]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const query = searchValue.trim();
    setMenuOpen(false);
    navigate(query ? `/catalogo?q=${encodeURIComponent(query)}` : "/catalogo");
  }

  const isCatalogOrProduct =
    location.pathname === "/catalogo" || location.pathname.startsWith("/producto");
  const isHomeRoot = location.pathname === "/" && location.hash !== "#la-tienda";
  const isStoreSection = location.pathname === "/" && location.hash === "#la-tienda";

  return (
    <header className="navbar navbar-expand-lg">
      <div className="navbar-top-tier">
        <div className="container navbar-top-inner">
          <div className="navbar-search-slot">
            <form
              className="nav-search"
              role="search"
              aria-label="Buscar vinilos (escritorio)"
              onSubmit={handleSearchSubmit}
            >
              <SearchIcon />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Buscar artista, álbum o sello..."
                aria-label="Buscar vinilos"
              />
            </form>
          </div>

          <Link to="/" className="navbar-brand" aria-label="La Vitrola — Inicio">
            <img
              src="/imagenes/Logo.png"
              alt=""
              width="92"
              height="34"
              className="brand-logo"
            />
          </Link>

          <div className="navbar-right-controls">
            <NavLink
              to="/carrito"
              className={({ isActive }) => `nav-cart${isActive ? " active" : ""}`}
              aria-label="Ir al carrito de compras"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M6 7h12l-1 13H7L6 7z" />
                <path d="M9 7a3 3 0 0 1 6 0" />
              </svg>
              <span className="nav-cart-label">Carrito</span>
              <span className="cart-badge tabular-nums">{totalCartUnits}</span>
            </NavLink>

            <button
              className="mobile-menu-btn d-lg-none"
              type="button"
              aria-controls="mainNavbar"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="navbar-bottom-tier">
        <div className="container">
          <div
            className={`collapse navbar-collapse navbar-collapse-vitrola${menuOpen ? " show" : ""}`}
            id="mainNavbar"
          >
            <nav className="navbar-links" aria-label="Navegación principal">
              <Link
                to="/"
                className={`nav-link${isHomeRoot ? " active" : ""}`}
                aria-current={isHomeRoot ? "page" : undefined}
              >
                Inicio
              </Link>
              <Link
                to="/catalogo"
                className={`nav-link${isCatalogOrProduct ? " active" : ""}`}
                aria-current={location.pathname === "/catalogo" ? "page" : undefined}
              >
                Catálogo
              </Link>
              <Link
                to="/#la-tienda"
                className={`nav-link${isStoreSection ? " active" : ""}`}
              >
                La Tienda
              </Link>
              <Link
                to="/pedidos"
                className={`nav-link${location.pathname === "/pedidos" ? " active" : ""}`}
                aria-current={location.pathname === "/pedidos" ? "page" : undefined}
              >
                Mis pedidos
              </Link>
              <Link
                to="/favoritos"
                className={`nav-link${location.pathname === "/favoritos" ? " active" : ""}`}
                aria-current={location.pathname === "/favoritos" ? "page" : undefined}
              >
                Favoritos {totalFavorites > 0 ? `(${totalFavorites})` : ""}
              </Link>
            </nav>

            <div className="mobile-search-wrap">
              <form
                className="nav-search"
                role="search"
                aria-label="Buscar vinilos (móvil)"
                onSubmit={handleSearchSubmit}
              >
                <SearchIcon />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Buscar artista, álbum o sello..."
                  aria-label="Buscar vinilos"
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

