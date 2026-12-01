// TODO (Integrante 2): Render vinyl cover, title, artist, price, stock, link to detail, and Add to Cart action.
export default function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.title}</h3>
      <p>{product.artist}</p>
      <p>${product.price}</p>
      <p>Stock: {product.stock}</p>
    </article>
  );
}
