import { useParams } from "react-router-dom";

// TODO (Integrante 2): Display full vinyl details, stock status, and Add to Cart button.
export default function ProductDetailPage() {
  const { id } = useParams();

  return (
    <section>
      <h1>Detalle del Producto #{id}</h1>
      <p>Vista de detalle en construcción.</p>
    </section>
  );
}
