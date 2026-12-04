import axios from "axios";
import { useUiStore } from "../stores/uiStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Interceptor: inyecta el JWT en cada request ──────────────────────────────
// Lee el token directamente desde localStorage para evitar depender del ciclo
// de vida de React (el interceptor vive fuera del árbol de componentes).
api.interceptors.request.use(
  (config) => {
    useUiStore.getState().startLoading();
    try {
      const raw = localStorage.getItem("auth-storage");
      const parsed = raw ? JSON.parse(raw) : null;
      const token = parsed?.state?.token ?? null;

      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    } catch {
      // Si falla el parseo no bloqueamos la request
    }
    return config;
  },
  (error) => {
    useUiStore.getState().stopLoading();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    useUiStore.getState().stopLoading();
    return response;
  },
  (error) => {
    useUiStore.getState().stopLoading();
    return Promise.reject(error);
  }
);

export default api;