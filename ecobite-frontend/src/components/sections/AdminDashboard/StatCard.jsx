import { useRef } from "react";
import { useCountUp } from "react-countup";
import "./StatCard.css";

function StatCard({ title, value, format, unit }) {
  const countUpRef = useRef(null);
  const numericValue = Number(value);
  const isNumeric =
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(numericValue);

  useCountUp({
    ref: countUpRef,
    end: isNumeric ? numericValue : 0,
    duration: 1.5,
    formattingFn: format,
  });

  return (
    <article className="stat-card">
      <h3 className="stat-card__title">{title}</h3>
      <div className="stat-card__value-row">
        <span className="stat-card__value" ref={isNumeric ? countUpRef : null}>
          {isNumeric ? null : format ? format(value) : value}
        </span>
        {unit && <span className="stat-card__unit">{unit}</span>}
      </div>
    </article>
  );
}

export default StatCard;

