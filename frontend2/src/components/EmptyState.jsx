export function EmptyState({ title, description, spinning = false, action = null }) {
  return (
    <div className="empty-state">
      <div
        className={`empty-state-vinyl${spinning ? " is-spinning" : ""}`}
        aria-hidden="true"
      />
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}

