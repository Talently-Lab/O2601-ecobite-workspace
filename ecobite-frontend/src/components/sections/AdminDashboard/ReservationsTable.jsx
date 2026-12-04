import "./ReservationsTable.css";

function ReservationsTable({ data = [] }) {
  return (
    <div className="reservations-table-scroll">
      <table className="reservations-table">
        <thead>
          <tr>
            <th>Fecha creación</th>
            <th>Nombre Excedente</th>
            <th>Peso</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={4} className="reservations-table__empty">
                No hay reservas para mostrar.
              </td>
            </tr>
          ) : (
            data.map((item) => (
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
