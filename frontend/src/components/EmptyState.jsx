export function EmptyState({
  title,
  description,
  spinning = false,
  action = null,
  headingLevel = "h2"
}) {
  const Heading = headingLevel;

  return (
    <div className="empty-state">
      <div
        className={`empty-state-vinyl${spinning ? " is-spinning" : ""}`}
        aria-hidden="true"
      />
      <Heading className="empty-state-title">{title}</Heading>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}
