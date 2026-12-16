import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand-name">La Vitrola</div>
          </div>

          <div>
            <h2 className="footer-heading">Navegación</h2>
            <ul className="footer-links">
              <li>
                <Link to="/">Inicio</Link>
              </li>
              <li>
                <Link to="/catalogo">Catálogo completo</Link>
              </li>
              <li>
                <Link to="/catalogo?condicion=vintage">Vinilos Vintage</Link>
              </li>
              <li>
                <Link to="/catalogo?condicion=nuevo">Vinilos Nuevos</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Tu compra</h2>
            <ul className="footer-links">
              <li>
                <Link to="/carrito">Carrito de compras</Link>
              </li>
              <li>
                <Link to="/checkout">Resumen y confirmación</Link>
              </li>
              <li>
                <Link to="/pedidos">Mis pedidos</Link>
              </li>
              <li>
                <Link to="/favoritos">Mis favoritos</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 La Vitrola · Discos de Vinilo</span>
        </div>
      </div>
    </footer>
  );
}

