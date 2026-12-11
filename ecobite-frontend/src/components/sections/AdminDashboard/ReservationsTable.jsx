import { useMemo, useState } from "react";
import "./ReservationsTable.css";

// Lista personalizada opcional para ordenar estados en el futuro (ej. ["Retirada", "Pendiente", "Cancelada"]).
// Si está vacía o un estado no está incluido, se ordena alfabéticamente.
const STATUS_ORDER = [];

const COLUMNS = [
  { key: "date", label: "Fecha creación", defaultDirection: "desc" },
  { key: "foodName", label: "Nombre Excedente", defaultDirection: "asc" },
  { key: "weightKg", label: "Peso", defaultDirection: "desc" },
  { key: "status", label: "Estado", defaultDirection: "asc" },
];

function parseDateValue(value) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function compareStatus(aStatus, bStatus) {
  const aStr = String(aStatus || "");
  const bStr = String(bStatus || "");

  if (STATUS_ORDER.length > 0) {
    const aIndex = STATUS_ORDER.findIndex(
      (s) => s.toLowerCase() === aStr.toLowerCase()
    );
    const bIndex = STATUS_ORDER.findIndex(
      (s) => s.toLowerCase() === bStr.toLowerCase()
    );

    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
    if (aIndex !== -1) return -1;
    if (bIndex !== -1) return 1;
  }

  return aStr.localeCompare(bStr, "es", { sensitivity: "base" });
}

function ReservationsTable({ data = [] }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handleSort = (columnKey, defaultDirection) => {
    setSortConfig((prev) => {
      if (prev.key === columnKey) {
        return {
          key: columnKey,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key: columnKey, direction: defaultDirection };
    });
  };

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;

    const factor = sortConfig.direction === "asc" ? 1 : -1;

    return [...data].sort((a, b) => {
      switch (sortConfig.key) {
        case "date":
          return (parseDateValue(a.date) - parseDateValue(b.date)) * factor;
        case "foodName":
          return (
            String(a.foodName || "").localeCompare(
              String(b.foodName || ""),
              "es",
              { sensitivity: "base" }
            ) * factor
          );
        case "weightKg":
          return ((Number(a.weightKg) || 0) - (Number(b.weightKg) || 0)) * factor;
        case "status":
          return compareStatus(a.status, b.status) * factor;
        default:
          return 0;
      }
    });
  }, [data, sortConfig]);

  return (
    <div className="reservations-table-scroll">
      <table className="reservations-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => {
              const isActive = sortConfig.key === col.key;
              return (
                <th
                  key={col.key}
                  className="reservations-table__th--sortable"
                  onClick={() => handleSort(col.key, col.defaultDirection)}
                >
                  <span className="reservations-table__th-content">
                    {col.label}
                    {isActive && (
                      <i
                        className={`fa-solid ${
                          sortConfig.direction === "asc"
                            ? "fa-arrow-up"
                            : "fa-arrow-down"
                        } reservations-table__sort-icon`}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={4} className="reservations-table__empty">
                No hay reservas para mostrar.
              </td>
            </tr>
          ) : (
            sortedData.map((item) => (
              <tr key={item.id}>
                <td>{item.date}</td>
                <td>{item.foodName}</td>
                <td>{item.weightKg} kg</td>
                <td>
                  <span
                    className={`reservations-table__status reservations-table__status--${String(
                      item.status || ""
                    )
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ReservationsTable;
