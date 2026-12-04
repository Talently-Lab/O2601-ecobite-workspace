const DAYS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const MONTHS_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/**
 * Formatea una fecha "YYYY-MM-DD" en español.
 * @param {string} dateStr - Fecha en formato ISO corto (YYYY-MM-DD)
 * @param {boolean} isCompact - Si es true devuelve "dd-mmm", si es false "ddd-dd-mmm-yyyy"
 * @returns {string}
 */
export function formatChartDate(dateStr, isCompact = false) {
  if (!dateStr) return "";

  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;

  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  const date = new Date(year, monthIndex, day);
  if (Number.isNaN(date.getTime())) return dateStr;

  const dd = String(day).padStart(2, "0");
  const mmm = MONTHS_ES[monthIndex] ?? "";

  if (isCompact) {
    return `${dd}-${mmm}`;
  }

  const ddd = DAYS_ES[date.getDay()] ?? "";
  return `${ddd} ${dd}-${mmm}-${year}`;
}
