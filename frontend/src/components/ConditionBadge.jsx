export function ConditionBadge({ condicion, soldOut = false }) {
  if (soldOut) {
    return <span className="badge badge-agotado">Agotado</span>;
  }

  return condicion === "vintage" ? (
    <span className="badge badge-vintage">Vintage</span>
  ) : (
    <span className="badge badge-nuevo">Nuevo</span>
  );
}

