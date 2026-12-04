import "./StatCard.css";

function StatCard({ title, value, unit }) {
  return (
    <article className="stat-card">
      <h3 className="stat-card__title">{title}</h3>
      <div className="stat-card__value-row">
        <span className="stat-card__value">{value}</span>
        {unit && <span className="stat-card__unit">{unit}</span>}
      </div>
    </article>
  );
}

export default StatCard;
