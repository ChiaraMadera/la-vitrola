export function StockIndicator({ stock }) {
  if (stock <= 0) {
    return (
      <span className="stock-label stock-out">
        <span className="stock-dot" />
        Sin stock
      </span>
    );
  }

  if (stock <= 2) {
    return (
      <span className="stock-label stock-low">
        <span className="stock-dot" />
        ¡Últimas {stock} u.!
      </span>
    );
  }

  return (
    <span className="stock-label stock-ok">
      <span className="stock-dot" />
      Stock: {stock} u.
    </span>
  );
}

