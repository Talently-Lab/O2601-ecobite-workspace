import { useEffect, useMemo, useState } from "react";
import { getReservations } from "../../../services/dashboardService";
import ReservationsTable from "./ReservationsTable";
import "./ReservationsTableContainer.css";

const ALL_STATUSES = "ALL";

function TableContainer() {
  const [reservations, setReservations] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(ALL_STATUSES);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await getReservations();
        const list = response?.data ?? response;
        setReservations(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error("Error al cargar reservas:", error);
      }
    };

    fetchReservations();
  }, []);

  const statusOptions = useMemo(() => {
    return [...new Set(reservations.map((item) => item.status).filter(Boolean))];
  }, [reservations]);

  const filteredReservations = useMemo(() => {
    if (selectedStatus === ALL_STATUSES) return reservations;
    return reservations.filter((item) => item.status === selectedStatus);
  }, [reservations, selectedStatus]);

  return (
    <section className="table-container" aria-label="Tabla de reservas">
      <div className="table-container__header">
        <h2 className="table-container__title">Reservas</h2>
        <select
          className="table-container__filter"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          aria-label="Filtrar por estado"
        >
          <option value={ALL_STATUSES}>Mostrar todo</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <ReservationsTable data={filteredReservations} />
    </section>
  );
}

export default TableContainer;
