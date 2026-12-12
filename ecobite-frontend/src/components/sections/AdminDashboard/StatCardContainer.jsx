import { useEffect, useState } from "react";
import { getStats } from "../../../services/dashboardService";
import { STAT_CARDS_CONFIG } from "./statCardConfig";
import StatCard from "./StatCard";
import "./StatCardContainer.css";

function StatCardContainer() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getStats();
        setStats(response?.data ?? response);
      } catch (error) {
        console.error("Error al cargar estadísticas:", error);
      }
    };

    fetchStats();
  }, []);

  if (!stats) return null;

  return (
    <section className="stat-card-container" aria-label="Estadísticas generales">
      {STAT_CARDS_CONFIG.map(({ key, title, unit, format }) => (
        <StatCard
          key={key}
          title={title}
          value={stats[key]}
          format={format}
          unit={unit}
        />
      ))}
    </section>
  );
}

export default StatCardContainer;
