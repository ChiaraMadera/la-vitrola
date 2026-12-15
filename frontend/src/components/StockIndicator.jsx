export function StockIndicator({ stock }) {
  if (stock <= 0) {
    return (
      <span className="stock-label stock-out">
        <span className="stock-dot" aria-hidden="true" />
        Sin stock
      </span>
    );
  }

  if (stock <= 2) {
    return (
      <span className="stock-label stock-low">
        <span className="stock-dot" aria-hidden="true" />
        ¡Últimas {stock} u.!
      </span>
    );
  }

  return (
    <span className="stock-label stock-ok">
      <span className="stock-dot" aria-hidden="true" />
      Stock: {stock} u.
    </span>
  );
}
