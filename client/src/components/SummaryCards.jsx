export default function SummaryCards({ summary }) {
  const cards = [
    { key: 'total', label: 'Total', value: summary?.total ?? 0, tone: 'neutral' },
    { key: 'open', label: 'Open', value: summary?.open ?? 0, tone: 'open' },
    { key: 'inProgress', label: 'In Progress', value: summary?.inProgress ?? 0, tone: 'progress' },
    { key: 'resolved', label: 'Resolved', value: summary?.resolved ?? 0, tone: 'resolved' },
    { key: 'critical', label: 'Critical', value: summary?.critical ?? 0, tone: 'critical' },
  ];

  return (
    <section className="summary-grid" aria-label="Task summary counts">
      {cards.map((card) => (
        <article key={card.key} className={`summary-card summary-card--${card.tone}`}>
          <span className="summary-card__label">{card.label}</span>
          <strong className="summary-card__value" data-testid={`summary-${card.key}`}>
            {card.value}
          </strong>
        </article>
      ))}
    </section>
  );
}
