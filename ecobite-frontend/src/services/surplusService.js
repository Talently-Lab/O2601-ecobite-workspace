import api from "./api";

export const getProductos = async (params = {}) => {
  try {
    const response = await api.get("/surpluses", { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/*Usar cuando exista */
export const getProductoById = async (id) => {
  try {
    const response = await api.get(`/surpluses/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createSurplus = async (surplusData) => {
  try {
    const response = await api.post("/surpluses", surplusData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getProductos,
  getProductoById,
  createSurplus,
};
