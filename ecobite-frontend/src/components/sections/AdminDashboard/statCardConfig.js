const numberFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const STAT_CARDS_CONFIG = [
  {
    key: "totalReservations",
    title: "Reservaciones Totales",
    unit: "reservas",
    format: (value) => numberFormatter.format(value ?? 0),
  },
  {
    key: "totalPickedUp",
    title: "Pedidos Retirados",
    unit: "retiros",
    format: (value) => numberFormatter.format(value ?? 0),
  },
  {
    key: "totalRevenue",
    title: "Ingresos Totales",
    unit: "",
    format: (value) => currencyFormatter.format(value ?? 0),
  },
  {
    key: "totalKgRescued",
    title: "Alimentos Rescatados",
    unit: "kg",
    format: (value) => numberFormatter.format(value ?? 0),
  },
  {
    key: "totalCo2Saved",
    title: "CO₂ Ahorrado",
    unit: "kg CO₂",
    format: (value) => numberFormatter.format(value ?? 0),
  },
  {
    key: "pickupRate",
    title: "Tasa de Retiro",
    unit: "%",
    format: (value) => numberFormatter.format(value ?? 0),
  },
];
