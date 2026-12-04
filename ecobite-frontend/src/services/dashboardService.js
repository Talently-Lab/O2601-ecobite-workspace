import api from "./api";

export const getWeekly = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/weekly", { params });
    return response.data;
  } catch (error) {
    console.error("Error al obtener datos de la semana:", error);
    throw error;
  }
};

export const getStats = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/stats", { params });
    return response.data;
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    throw error;
  }
};

export const getReservations = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/reservations", { params });
    return response.data;
  } catch (error) {
    console.error("Error al obtener reservas:", error);
    throw error;
  }
};