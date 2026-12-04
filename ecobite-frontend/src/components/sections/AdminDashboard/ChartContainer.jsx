import { useEffect, useState } from "react";
import Chart from "./Chart";
import { getWeekly } from "../../../services/dashboardService";
import "./ChartContainer.css";

function ChartContainer() {

  const [weeklyData, setWeeklyData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const response = await getWeekly();

      setWeeklyData(response.data);
    };

    fetchData();
  }, []);

  return (
    <div className="chart-container-wrapper">
      <h2>Kilogramos rescatados por día</h2>

      <Chart data={weeklyData} />
    </div>
  );
}

export default ChartContainer;
