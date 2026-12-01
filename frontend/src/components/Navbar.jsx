import { Link } from "react-router-dom";

// TODO (Integrante 2): Style navbar and display cart item count from useCart().
export default function Navbar() {
  return (
    <header>
      <nav className="container" style={{ display: "flex", gap: "1rem" }}>
        <Link to="/">Inicio</Link>
        <Link to="/catalogo">Catálogo</Link>
        <Link to="/carrito">Carrito</Link>
      </nav>
    </header>
  );
}
