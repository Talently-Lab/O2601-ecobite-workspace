import api from "./api";

export const getWeekly = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/weekly", { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getStats = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/stats", { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getReservations = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/reservations", { params });
    const reservations = Array.isArray(response.data)
      ? response.data
      : response.data?.data ?? [];

    const statusCounts = reservations.reduce((acc, item) => {
      const status = item.status || "Sin estado";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const breakdown = Object.entries(statusCounts)
      .map(([status, count]) => `${count} ${status}`)
      .join("; ");



    return response.data;
  } catch (error) {
    throw error;
  }
};